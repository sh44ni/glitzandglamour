import {createHash} from 'node:crypto';
import type { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import {
    getRequiredSpecialEventInitialIds,
    validateAdminContractPayload,
    validateClientSpecialEventPayload,
} from '@/lib/contracts/adminContractPayload';
import { renderFrozenContractHtml } from '@/lib/contracts/renderFrozenContract';
import { wrapSpecialEventContractForPdf } from '@/lib/contracts/pdfHtmlShell';
import { renderHtmlToPdfLetter } from '@/lib/contracts/htmlToPdf';
import { uploadContractHtmlSnapshot, uploadContractPdf } from '@/lib/contracts/uploadPdf';
import { logContractAudit } from '@/lib/contracts/contractAuditLog';
import {
    emailAdminClientSigned,
    emailClientContractReceived,
} from '@/lib/contracts/contractEmails';
import { sendCustomSMS } from '@/lib/sms';

type InviteRow = {
    id: string;
    adminPayload: unknown;
    lifecycleStatus: string;
    expiresAt: Date;
};

export async function submitSpecialEventContract(opts: {
    invite: InviteRow;
    body: unknown;
    ip: string;
    ua: string;
}): Promise<{ ok: true; referenceCode: string } | { ok: false; status: number; error: string }> {
    const { invite, body, ip, ua } = opts;
    const now = new Date();

    if (invite.lifecycleStatus !== 'SENT') {
        return { ok: false, status: 409, error: 'This contract is not awaiting client signature.' };
    }

    const adminParsed = validateAdminContractPayload(invite.adminPayload);
    if (!adminParsed.ok) {
        return { ok: false, status: 500, error: 'Contract data is invalid. Contact the studio.' };
    }

    const requiredInitialIds = getRequiredSpecialEventInitialIds(adminParsed.data);
    const clientParsed = validateClientSpecialEventPayload(body, requiredInitialIds);
    if (!clientParsed.ok) {
        return { ok: false, status: 400, error: clientParsed.message };
    }

    let sigBytes: Uint8Array;
    try {
        sigBytes = Uint8Array.from(Buffer.from(clientParsed.data.signaturePngBase64, 'base64'));
    } catch {
        return { ok: false, status: 400, error: 'Invalid signature data' };
    }
    if (sigBytes.length < 40) {
        return { ok: false, status: 400, error: 'Invalid signature data' };
    }

    const referenceCode = adminParsed.data.contractNumber;
    const generatedAtIso = now.toISOString();

    const audit = {
        clientSignedAtIso: generatedAtIso,
        clientIp: ip,
        clientUa: ua.slice(0, 500),
    };

    const frozenHtml = renderFrozenContractHtml(adminParsed.data, clientParsed.data, 'client_signed', null, audit);

    const htmlKey = `contracts/exec-${invite.id}-${createHash('sha256').update(frozenHtml).digest('hex').slice(0,20)}-client.html`;
    try {
        await uploadContractHtmlSnapshot(htmlKey, wrapSpecialEventContractForPdf(frozenHtml));
    } catch (e) {
        console.error('[contract-sign] HTML upload:', e);
        return { ok: false, status: 503, error: 'Could not store executed contract. Please contact the studio.' };
    }

    const pdfBytes = await renderHtmlToPdfLetter(wrapSpecialEventContractForPdf(frozenHtml));
    if (!pdfBytes) {
        return {
            ok: false,
            status: 503,
            error: 'We could not generate your PDF right now. Please try again or contact the studio.',
        };
    }

    const pdfKey = `contracts/signing-${invite.id}-${createHash('sha256').update(pdfBytes).digest('hex').slice(0,20)}.pdf`;
    try {
        await uploadContractPdf(pdfKey, pdfBytes);
    } catch (e) {
        console.error('[contract-sign] PDF upload:', e);
        return { ok: false, status: 503, error: 'Could not store signed PDF. Please contact the studio.' };
    }

    const storedClient = {
        ...clientParsed.data,
        mode: 'special-events-v1' as const,
        geoConsent: true as const,
    } as unknown as Prisma.InputJsonValue;
    const updated = await prisma.contractSigningInvite.updateMany({
        where: {
            id: invite.id,
            lifecycleStatus: 'SENT',
            expiresAt: { gt: now },
        },
        data: {
            lifecycleStatus: 'CLIENT_SIGNED',
            status: 'COMPLETED',
            completedAt: now,
            clientSignedAt: now,
            clientPayload: storedClient,
            formData: storedClient,
            referenceCode,
            executionHtmlKey: htmlKey,
            pdfKey,
            clientPhasePdfKey: pdfKey,
            submittedIp: ip,
            submittedUa: ua.slice(0, 500),
        },
    });

    if (updated.count === 0) {
        return { ok: false, status: 409, error: 'This agreement was already submitted or is no longer available.' };
    }

    await logContractAudit(invite.id, 'client_signed', { referenceCode, htmlKey, pdfKey }, ip);

    const owner = process.env.OWNER_NOTIFICATION_ID;
    if (owner) {
        await emailAdminClientSigned({
            to: owner,
            contractNumber: adminParsed.data.contractNumber,
            clientName: clientParsed.data.printedName,
            referenceCode,
        });
    }
    if (adminParsed.data.email) {
        await emailClientContractReceived({
            to: adminParsed.data.email,
            contractNumber: adminParsed.data.contractNumber,
            pdf: Buffer.from(pdfBytes),
            contractType: adminParsed.data.contractType,
        });
    }

    // SMS notification to Jojany when contract is signed
    const ownerPhone = process.env.OWNER_PHONE_NUMBER || '+17602905910';
    try {
        await sendCustomSMS(
            ownerPhone,
            `📝 Contract signed! ${clientParsed.data.printedName} just signed contract ${adminParsed.data.contractNumber}. Open Admin → Contracts to review and countersign.`,
            'contract_signed_sms'
        );
    } catch (e) {
        console.error('[contract-sign] SMS notification to owner failed:', e);
    }

    return { ok: true, referenceCode };
}

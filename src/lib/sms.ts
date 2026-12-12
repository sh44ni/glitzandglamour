import {trackAsync} from './crm/operation';
// Pingram SMS helper
// Falls back to console.log if API key is placeholder

import { logNotification, detectSmsError, detectPingramSoftWarning } from './notifLogger';
import { generateReviewMessage } from './reviewAI';
import { buildPingram } from './pingramClient';
import {deferNotification} from './crm/notificationQueue';

export type PingramSendResult = {
    success: boolean;
    queued?: boolean;
    reason?: 'no-key' | 'soft-failure' | 'exception';
    errorCode?: string;
    trackingId?: string;
    rawResponse?: unknown;
    rawError?: unknown;
};

// Internal single-purpose dispatcher so every helper surfaces the Pingram
// response truthfully instead of blindly logging "sent" on 2xx.
export async function dispatchSms(opts: {
    bookingId: string;
    event: string;
    toId: string;        // Pingram user id (phone or email-like stable id)
    toNumber: string;    // E.164 phone
    message: string;
    type?: string;       // Pingram notification type; defaults to 'booking_request'
}): Promise<PingramSendResult> {
    const queued=deferNotification('SMS',opts);if(queued)return queued;
    const { bookingId, event, toId, toNumber, message } = opts;
    const notificationType = opts.type || 'booking_request';

    const pingram = await buildPingram();
    if (!pingram) {
        console.log('[SMS SKIPPED - No Pingram key]', { event, toNumber });
        await logNotification({
            bookingId, type: 'sms', event, recipient: toNumber, status: 'skipped',
            error: 'no_api_key', message,
        });
        return { success: false, reason: 'no-key', errorCode: 'no_api_key' };
    }

    try {
        const response = await pingram.send({
            type: notificationType,
            to: { id: toId, number: toNumber },
            sms: { message },
        }) as { trackingId?: string; messages?: string[] } | undefined;

        const trackingId = response?.trackingId;
        const soft = detectPingramSoftWarning(response);

        if (soft) {
            // Pingram returned 2xx but signalled the SMS did not actually dispatch
            // (e.g. type not configured, channel off, recipient unsubscribed).
            console.warn('[SMS SOFT-FAILURE]', { event, toNumber, trackingId, warning: soft, response });
            await logNotification({
                bookingId, type: 'sms', event, recipient: toNumber, status: 'failed',
                error: soft,
                message: trackingId ? `[tracking=${trackingId}] ${message}` : message,
            });
            return { success: false, reason: 'soft-failure', errorCode: soft, trackingId, rawResponse: response };
        }

        await logNotification({
            bookingId, type: 'sms', event, recipient: toNumber, status: 'sent',
            message: trackingId ? `[tracking=${trackingId}] ${message}` : message,
        });
        return { success: true, trackingId, rawResponse: response };
    } catch (error) {
        const errCode = detectSmsError(error);
        console.error('[SMS ERROR]', { event, toNumber, error });
        await logNotification({
            bookingId, type: 'sms', event, recipient: toNumber, status: 'failed',
            error: errCode, message,
        });
        return { success: false, reason: 'exception', errorCode: errCode, rawError: error };
    }
}

// ── Jojo: new booking alert ─────────────────────────────────────────────────

async function handlesendBookingSMS(
    bookingId: string,
    customerName: string,
    service: string,
    date: string,
    time: string,
    notes?: string,
    phone?: string | null
): Promise<PingramSendResult> {
    const ownerPhone = process.env.OWNER_PHONE_NUMBER || '+17602905910';
    const ownerId = process.env.OWNER_NOTIFICATION_ID || 'info@glitzandglamours.com';
    const phoneInfo = phone ? ` Phone: ${phone}.` : '';
    const message = `New booking! ${customerName} wants ${service} on ${date} at ${time}.${phoneInfo} Notes: ${notes || 'None'}. Login: glitzandglamours.com/admin`;

    return dispatchSms({
        bookingId, event: 'booking_received',
        toId: ownerId, toNumber: ownerPhone, message,
    });
}

// ── Client SMS helpers ────────────────────────────────────────────────────────

async function handlesendClientConfirmationSMS(bookingId: string, phone: string, customerName: string, service: string, date: string, time: string) {
    const msg = `Hi ${customerName}! ✅ Your appointment for ${service} on ${date} at ${time} is confirmed at Glitz & Glamour. See you soon! 💅 - Jojo`;
    return dispatchSms({ bookingId, event: 'booking_confirmed', toId: phone, toNumber: phone, message: msg });
}

async function handlesendClientRescheduledSMS(bookingId: string, phone: string, customerName: string, service: string, date: string, time: string) {
    const msg = `Hi ${customerName}! 🗓️ Your Glitz & Glamour appointment for ${service} has been rescheduled to ${date} at ${time}. Questions? Reply or call us! - Jojo`;
    return dispatchSms({ bookingId, event: 'booking_rescheduled', toId: phone, toNumber: phone, message: msg });
}

async function handlesendClientCancellationSMS(bookingId: string, phone: string, customerName: string, service: string, date: string) {
    const msg = `Hi ${customerName}, your Glitz & Glamour appointment for ${service} on ${date} has been cancelled. To rebook, visit glitzandglamours.com or contact us. Sorry for any inconvenience! - Jojo`;
    return dispatchSms({ bookingId, event: 'booking_cancelled', toId: phone, toNumber: phone, message: msg });
}

// Jojo no longer gets a cancellation SMS — only the client does.
async function handlesendCancellationSMS(_name: string, _service: string, _date: string) {
    return { success: true };
}

async function handlesendCustomSMS(phone: string, message: string, event: string = 'manual_sms') {
    return dispatchSms({ bookingId: 'manual', event, toId: phone, toNumber: phone, message });
}

async function handlesendClientCompletedSMS(bookingId: string, phone: string, customerName: string, service: string) {
    const firstName = customerName.trim().split(' ')[0];
    const msg = `Hi ${firstName}! 🌸 Your ${service} appointment is all done — thank you for visiting Glitz & Glamour! We'd love to see you again. Book anytime at glitzandglamours.com 💅 - Jojo`;
    return dispatchSms({ bookingId, event: 'booking_completed', toId: phone, toNumber: phone, message: msg });
}

async function handlesendReviewRequestSMS(
    bookingId: string,
    phone: string,
    customerName: string,
    reviewUrl: string,
    isFirstVisit: boolean,
    service?: string
) {
    const firstName = customerName.trim().split(' ')[0];
    // AI generates a unique, attractive message with [REVIEW_LINK] placeholder
    const { sms } = await generateReviewMessage(firstName, service || '', isFirstVisit);
    const msg = sms.includes('[REVIEW_LINK]')
        ? sms.replace('[REVIEW_LINK]', reviewUrl)
        : `${sms} ${reviewUrl}`;
    return dispatchSms({ bookingId, event: 'review_request', toId: phone, toNumber: phone, message: msg });
}

function normalizePhoneE164(phone: string): string {
    const trimmed = phone.trim();
    const rawDigits = trimmed.replace(/\D/g, '');
    if (!rawDigits) return trimmed;
    if (trimmed.startsWith('+')) return `+${rawDigits}`;
    if (rawDigits.length === 10) return `+1${rawDigits}`;
    if (rawDigits.length === 11 && rawDigits.startsWith('1')) return `+${rawDigits}`;
    return `+${rawDigits}`;
}

async function handlesendContractVoidedSMS(opts: {
    contractNumber: string;
    phone: string;
    clientName: string;
    noteClient: string;
}): Promise<PingramSendResult> {
    const { contractNumber, phone, clientName, noteClient } = opts;
    const e164 = normalizePhoneE164(phone);
    const name = clientName ? clientName.trim().split(' ')[0] : 'there';
    const noteText = noteClient.trim() ? ` Note: "${noteClient.trim()}"` : '';
    const message = `Glitz & Glamour Studio: Hello ${name}, your event agreement (${contractNumber}) has been voided.${noteText} If you have questions, please call or text us at (760) 290-5910.`;
    return dispatchSms({
        bookingId: contractNumber,
        event: 'contract_voided',
        toId: e164,
        toNumber: e164,
        message,
    });
}

async function handlesendAdminContractVoidedSMS(opts: {
    contractNumber: string;
    clientName: string;
    reasonInternal: string;
    noteClient: string;
}): Promise<PingramSendResult> {
    const ownerPhone = process.env.OWNER_PHONE_NUMBER || '+17602905910';
    const ownerId = process.env.OWNER_NOTIFICATION_ID || 'info@glitzandglamours.com';
    const { contractNumber, clientName, reasonInternal, noteClient } = opts;
    const message = `🚫 Contract Voided: ${contractNumber} (${clientName || 'Client'}) has been voided. Reason: "${reasonInternal}". Client note: "${noteClient}".`;
    return dispatchSms({
        bookingId: contractNumber,
        event: 'contract_admin_voided',
        toId: ownerId,
        toNumber: ownerPhone,
        message,
    });
}

// Internal — exposed for the admin diagnostic endpoint only
export async function __diagnosticSend(toNumber: string, toId: string): Promise<{
    hasApiKey: boolean;
    apiKeyPrefix?: string;
    apiKeySuffix?: string;
    apiKeyMetadata?: Record<string, unknown>;
    baseUrl: string;
    fromNumber?: string;
    ownerPhoneConfigured?: string;
    response?: unknown;
    error?: string;
    errorDetail?: unknown;
}> {
    const apiKey = process.env.PINGRAM_API_KEY;
    const baseUrl = process.env.PINGRAM_BASE_URL || 'https://api.pingram.io';
    const fromNumber = process.env.PINGRAM_FROM_NUMBER;
    const ownerPhoneConfigured = process.env.OWNER_PHONE_NUMBER;

    const hasApiKey = !!apiKey && apiKey !== 'placeholder';

    let apiKeyMetadata: Record<string, unknown> | undefined;
    let apiKeyPrefix: string | undefined;
    let apiKeySuffix: string | undefined;
    if (apiKey) {
        apiKeyPrefix = apiKey.slice(0, 14);  // e.g. "pingram_sk_eyJ"
        apiKeySuffix = apiKey.slice(-6);
        // Key is a JWT-like triple. Decode the middle segment (non-secret metadata).
        try {
            const parts = apiKey.replace(/^pingram_sk_/, '').replace(/^pingram_pk_/, '').split('.');
            if (parts.length >= 2) {
                const payload = Buffer.from(parts[1], 'base64').toString('utf8');
                apiKeyMetadata = JSON.parse(payload);
            }
        } catch {
            // ignore – metadata is best-effort
        }
    }

    if (!hasApiKey) {
        return { hasApiKey: false, baseUrl, fromNumber, ownerPhoneConfigured };
    }

    try {
        const { Pingram } = await import('pingram');
        const client = new Pingram({ apiKey: apiKey!, baseUrl });
        const response = await client.send({
            type: 'booking_request',
            to: { id: toId, number: toNumber },
            sms: { message: `[DIAGNOSTIC] Glitz & Glamour SMS test @ ${new Date().toISOString()}` },
        });
        return {
            hasApiKey: true, apiKeyPrefix, apiKeySuffix, apiKeyMetadata,
            baseUrl, fromNumber, ownerPhoneConfigured,
            response,
        };
    } catch (e) {
        const err = e as Error & { response?: unknown };
        let errorDetail: unknown = err?.message || String(e);
        // Pingram SDK throws ResponseError — try to read the raw fetch Response if present.
        const maybeResponse = (e as { response?: { status?: number; statusText?: string; text?: () => Promise<string> } })?.response;
        if (maybeResponse && typeof maybeResponse.text === 'function') {
            try {
                const bodyText = await maybeResponse.text();
                errorDetail = {
                    status: maybeResponse.status,
                    statusText: maybeResponse.statusText,
                    body: bodyText,
                };
            } catch {
                // ignore
            }
        }
        return {
            hasApiKey: true, apiKeyPrefix, apiKeySuffix, apiKeyMetadata,
            baseUrl, fromNumber, ownerPhoneConfigured,
            error: err?.message || String(e),
            errorDetail,
        };
    }
}

export const sendBookingSMS=trackAsync(handlesendBookingSMS);
export const sendClientConfirmationSMS=trackAsync(handlesendClientConfirmationSMS);
export const sendClientRescheduledSMS=trackAsync(handlesendClientRescheduledSMS);
export const sendClientCancellationSMS=trackAsync(handlesendClientCancellationSMS);
export const sendCancellationSMS=trackAsync(handlesendCancellationSMS);
export const sendCustomSMS=trackAsync(handlesendCustomSMS);
export const sendClientCompletedSMS=trackAsync(handlesendClientCompletedSMS);
export const sendReviewRequestSMS=trackAsync(handlesendReviewRequestSMS);
export const sendContractVoidedSMS=trackAsync(handlesendContractVoidedSMS);
export const sendAdminContractVoidedSMS=trackAsync(handlesendAdminContractVoidedSMS);

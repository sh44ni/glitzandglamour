import {operationContext} from './crm/context';
import {enqueue} from './crm/outbox';
import {trackAsync} from './crm/operation';
/**
 * Sends a silent push notification to all Apple Wallet devices
 * registered for a given loyalty card.
 *
 * Uses @parse/node-apn which properly handles HTTP/2 (required by Apple APN).
 * Apple Wallet then calls GET /v1/passes/... to download the fresh pass.
 */

import { prisma } from './prisma';
import fs from 'fs';
import path from 'path';

async function handlePushAppleWalletUpdate(loyaltyCardId: string,heartbeat?:()=>Promise<unknown>): Promise<{state:'ACCEPTED'|'FAILED'|'UNKNOWN';errorCode?:string}> {
    const context=operationContext.getStore();
    if(context&&context.action!=='worker.dispatch'){await enqueue('WALLET_CARD',{cardId:loyaltyCardId},{dedupeKey:context.requestId+':wallet:'+loyaltyCardId});return {state:'ACCEPTED',errorCode:'queued_for_worker'};}
    try {
        const devices = await prisma.appleWalletDevice.findMany({
            where: { loyaltyCardId },
        });

        if (devices.length === 0) {
            console.log(`[Apple Push] No registered devices for card ${loyaltyCardId}`);
            return {state:'FAILED',errorCode:'no_registered_devices'};
        }

        // eslint-disable-next-line @typescript-eslint/no-require-imports
        const apn = require('@parse/node-apn');

        let provider;

        // 1. Try Proven Certificates first (proven to work in previous logs)
        const certPath = path.join(process.env.CRM_CERT_DIR || path.join(process.cwd(),'certs'), 'pass-cert.pem');
        const keyPath = path.join(process.env.CRM_CERT_DIR || path.join(process.cwd(),'certs'), 'pass-key.pem');

        if (fs.existsSync(certPath) && fs.existsSync(keyPath)) {
            console.log('[Apple Push] Using proven certificate authentication (pass-cert.pem)');
            provider = new apn.Provider({
                cert: certPath,
                key: keyPath,
                production: true,
            });
        } 
        // 2. Fallback to Dedicated Push Certs
        else if (fs.existsSync(path.join(process.env.CRM_CERT_DIR || path.join(process.cwd(),'certs'), 'apple-push-cert.pem'))) {
            console.log('[Apple Push] Using dedicated apple-push-cert.pem');
            provider = new apn.Provider({
                cert: path.join(process.env.CRM_CERT_DIR || path.join(process.cwd(),'certs'), 'apple-push-cert.pem'),
                key: path.join(process.env.CRM_CERT_DIR || path.join(process.cwd(),'certs'), 'apple-push.key'),
                production: true,
            });
        }
        // 3. Fallback to .p8 Token Authentication
        else if (process.env.APPLE_PUSH_KEY_P8 && process.env.APPLE_PUSH_KEY_ID && process.env.APPLE_PUSH_TEAM_ID) {
            console.log('[Apple Push] Using .p8 Token Authentication');
            // Clean the key (remove quotes and handle escaped newlines)
            const rawKey = process.env.APPLE_PUSH_KEY_P8.trim().replace(/^"|"$/g, '');
            provider = new apn.Provider({
                token: {
                    key: rawKey.replace(/\\n/g, '\n'),
                    keyId: process.env.APPLE_PUSH_KEY_ID,
                    teamId: process.env.APPLE_PUSH_TEAM_ID
                },
                production: true
            });
        } else {
            console.warn('[Apple Push] No valid authentication credentials found (certs or .p8)');
            return {state:'FAILED',errorCode:'wallet_credentials_missing'};
        }

        let accepted=0,failed=0,unknown=0;
        for (const device of devices) {
            await heartbeat?.();
            try {
                const notification = new apn.Notification();
                notification.topic = 'pass.com.glitzandglamours.glitzglamour';
                notification.expiry = Math.floor(Date.now() / 1000) + 3600;
                notification.priority = 5; // Required for background/wallet pushes
                notification.pushType = 'background';
                notification.rawPayload = { aps: {} };

                let timer:ReturnType<typeof setTimeout>|undefined;
                const result=await Promise.race([provider.send(notification,device.pushToken),new Promise<never>((_,reject)=>{timer=setTimeout(()=>reject(new Error('APNs result timed out')),15000);})]).finally(()=>clearTimeout(timer));

                if (result.sent?.length > 0) {
                    accepted++;
                    console.log(`[Apple Push] ✅ Notified device ${device.deviceLibraryId}`);
                } else if (result.failed?.length > 0) {
                    failed++;
                    const err = result.failed[0];
                    if (err.error) {
                         console.warn(`[Apple Push] ⚠️ Internal Error for ${device.deviceLibraryId}: ${err.error.message || err.error}`);
                    } else {
                         console.warn(`[Apple Push] ⚠️ APNs Rejected ${device.deviceLibraryId}: ${err.status} ${err.response?.reason || ''}`);
                    }
                    if (err.status === '410' || err.response?.reason === 'Unregistered' || err.response?.reason === 'BadDeviceToken') {
                        await prisma.appleWalletDevice.delete({ where: { id: device.id } });
                        console.log(`[Apple Push] Removed stale device ${device.deviceLibraryId}`);
                    }
                }else unknown++;
            } catch (e: any) {
                unknown++;
                console.error(`[Apple Push] Error notifying ${device.deviceLibraryId}:`, e.message);
            }
        }

        provider.shutdown();
        console.log(`[Apple Push] Done for card ${loyaltyCardId}`);
        return unknown||accepted&&failed?{state:'UNKNOWN',errorCode:'wallet_partial_or_unknown'}:failed?{state:'FAILED',errorCode:'wallet_provider_rejected'}:{state:'ACCEPTED'};
    } catch (e: any) {
        console.error('[Apple Push] pushAppleWalletUpdate error:', e.message);
        return {state:'UNKNOWN',errorCode:'wallet_result_unknown'};
    }
}

export const pushAppleWalletUpdate=trackAsync(handlePushAppleWalletUpdate);

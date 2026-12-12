import type {DeliveryResult} from './crm/securityEmail';
import {operationContext} from './crm/context';
import {enqueue} from './crm/outbox';
import {trackAsync} from './crm/operation';
import { SignJWT, importPKCS8 } from 'jose';

async function handleUpdateGoogleWalletPass(loyaltyCardId: string, newStampCount: number):Promise<DeliveryResult> {
    const context=operationContext.getStore();
    if(context&&context.action!=='worker.dispatch'){await enqueue('GOOGLE_WALLET',{cardId:loyaltyCardId,stamps:newStampCount},{dedupeKey:context.requestId+':google-wallet:'+loyaltyCardId});return {state:'ACCEPTED',errorCode:'queued_for_worker'};}
    try {
        const clientEmail = process.env.GOOGLE_CLIENT_EMAIL;
        const privateKey = process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, '\n');
        const issuerId = process.env.GOOGLE_ISSUER_ID;

        if (!clientEmail || !privateKey || !issuerId) {
            return {state:'FAILED',errorCode:'wallet_credentials_missing'};
        }

        // 1. Create a signed JWT to request an access token
        const iat = Math.floor(Date.now() / 1000);
        const exp = iat + 3600;

        const jwtPayload = {
            iss: clientEmail,
            scope: 'https://www.googleapis.com/auth/wallet_object.issuer',
            aud: 'https://oauth2.googleapis.com/token',
            exp,
            iat
        };

        const key = await importPKCS8(privateKey, 'RS256');
        const token = await new SignJWT(jwtPayload)
            .setProtectedHeader({ alg: 'RS256', typ: 'JWT' })
            .sign(key);

        // 2. Fetch the access token
        const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
            method: 'POST', signal:AbortSignal.timeout(15000),
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: new URLSearchParams({
                grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
                assertion: token,
            })
        });

        const tokenData = await tokenRes.json();
        if (!tokenRes.ok || !tokenData.access_token) {
            return {state:'FAILED',errorCode:'wallet_token_rejected'};
        }

        // Must match the _v6 suffix used in route.ts
        const objectId = `${issuerId}.${loyaltyCardId}_v6`;
        const updateRes = await fetch(`https://walletobjects.googleapis.com/walletobjects/v1/loyaltyObject/${objectId}`, {
            method: 'PATCH', signal:AbortSignal.timeout(15000),
            headers: {
                'Authorization': `Bearer ${tokenData.access_token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                loyaltyPoints: {
                    balance: { string: newStampCount.toString() }
                }
            })
        });

        if (!updateRes.ok) {
            return {state:'FAILED',errorCode:'wallet_update_rejected'};
        }

        return {state:'ACCEPTED'};
    } catch {
        return {state:'UNKNOWN',errorCode:'wallet_result_unknown'};
    }
}

export const updateGoogleWalletPass=trackAsync(handleUpdateGoogleWalletPass);

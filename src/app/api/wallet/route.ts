import {withPublicOperation} from '@/lib/crm/operation';
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { auth } from '@/auth';
import { SignJWT, importPKCS8 } from 'jose';
import { getMobileOrWebUser } from '@/lib/mobileAuth';

async function handleGET(req: NextRequest) {
    try {
        const session = await auth();
        const mobileUser = await getMobileOrWebUser(req, session?.user?.email);
        if (!mobileUser) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

        const user = await prisma.user.findUnique({
            where: { id: mobileUser.id },
            include: { loyaltyCard: true },
        });

        if (!user || !user.loyaltyCard) {
            return NextResponse.json({ error: 'Loyalty card not found' }, { status: 404 });
        }

        const credentials = {
            client_email: process.env.GOOGLE_CLIENT_EMAIL,
            private_key: process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
            issuer_id: process.env.GOOGLE_ISSUER_ID
        };

        if (!credentials.client_email || !credentials.private_key || !credentials.issuer_id) {
            return NextResponse.json({ error: 'Google Wallet configuration is missing on server' }, { status: 500 });
        }

        // v5 class (bumped from v4 to pick up new locations/geofence data), v6 object
        const classId = `${credentials.issuer_id}.glitz_loyalty_v5`;
        const objectId = `${credentials.issuer_id}.${user.loyaltyCard.id}_v6`;

        const claims = {
            iss: credentials.client_email,
            aud: 'google',
            typ: 'savetowallet',
            payload: {
                loyaltyClasses: [{
                    id: classId,
                    issuerName: 'Glitz & Glamour Studio',
                    programName: 'LOYALTY CARD',
                    programLogo: {
                        sourceUri: { uri: 'https://raw.githubusercontent.com/sh44ni/glitzandglamour/master/public/favicon-glitz.png' },
                        contentDescription: { defaultValue: { language: 'en-US', value: 'Glitz & Glamour Logo' } }
                    },
                    heroImage: {
                        sourceUri: { uri: 'https://www.glitzandglamours.com/api/assets/wallet-banner' },
                        contentDescription: { defaultValue: { language: 'en-US', value: 'Glitz & Glamour Loyalty Card' } }
                    },
                    rewardsTier: 'Glam Member ✦',
                    reviewStatus: 'UNDER_REVIEW',
                    hexBackgroundColor: '#1A0A12',
                    loyaltyPoints: {
                        label: 'Stamps',
                        pointsType: 'points'
                    },
                    // 📍 Geofence: triggers a lock-screen notification when
                    // the customer's Android phone is within ~300 m of the salon.
                    locations: [{
                        latitude: 33.1813,
                        longitude: -117.2342,
                        relevantText: "You're near Glitz & Glamour! 💅 Don't forget to use your loyalty stamps today."
                    }]
                }],
                loyaltyObjects: [{
                    id: objectId,
                    classId: classId,
                    state: 'ACTIVE',
                    accountName: user.name || session?.user?.name || 'Glamour Client',
                    loyaltyPoints: {
                        balance: { string: user.loyaltyCard.currentStamps.toString() }
                    }
                }]
            }
        };

        // Parse key using jose
        const privateKey = await importPKCS8(credentials.private_key, 'RS256');

        // Sign token using jose
        const token = await new SignJWT(claims)
            .setProtectedHeader({ alg: 'RS256' })
            .setIssuedAt()
            .sign(privateKey);

        const saveUrl = `https://pay.google.com/gp/v/save/${token}`;

        return NextResponse.json({ saveUrl });
    } catch (error) {
        console.error('Wallet generation error:', error);
        return NextResponse.json({ error: 'Failed to generate Wallet link' }, { status: 500 });
    }
}

export const GET=withPublicOperation(handleGET,{"route":"/api/wallet","method":"GET"});

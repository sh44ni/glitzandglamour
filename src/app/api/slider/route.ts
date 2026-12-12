import {withPublicOperation} from '@/lib/crm/operation';
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { resolveImageUrl } from '@/lib/imageUrl';

// Public read-only endpoint — safe for browser fetch on the homepage.
// Admin write operations (POST/DELETE) remain at /api/admin/slider.
async function handleGET() {
    try {
        const images = await prisma.sliderImage.findMany({
            orderBy: { order: 'asc' },
        });
        return NextResponse.json({
            images: images.map(img => ({ ...img, url: resolveImageUrl(img.url) ?? img.url })),
        });
    } catch {
        return NextResponse.json({ error: 'Failed to fetch slider images.' }, { status: 500 });
    }
}

export const GET=withPublicOperation(handleGET,{"route":"/api/slider","method":"GET"});

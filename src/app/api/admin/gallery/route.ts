import {withCrm} from '@/lib/crm/operation';
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { isAdminRequest } from '@/lib/adminAuth';

// POST: Save a newly uploaded gallery image URL and its comma-separated tags
async function handlePOST(req: NextRequest) {
    if (!(await isAdminRequest(req))) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    try {
        const { url, tags } = await req.json();
        if (!url) return NextResponse.json({ error: 'Image URL is required' }, { status: 400 });

        const image = await prisma.galleryImage.create({
            data: { url, tags: tags || '' },
        });

        return NextResponse.json({ image });
    } catch (e) {
        return NextResponse.json({ error: 'Failed to save gallery image.' }, { status: 500 });
    }
}

// DELETE: Remove a gallery image
async function handleDELETE(req: NextRequest) {
    if (!(await isAdminRequest(req))) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    try {
        const { searchParams } = new URL(req.url);
        const id = searchParams.get('id');
        if (!id) return NextResponse.json({ error: 'ID is required' }, { status: 400 });

        await prisma.galleryImage.delete({ where: { id } });
        return NextResponse.json({ success: true });
    } catch (e) {
        return NextResponse.json({ error: 'Failed to delete gallery image.' }, { status: 500 });
    }
}

export const POST=withCrm(handlePOST,{"route":"/api/admin/gallery","method":"POST"});
export const DELETE=withCrm(handleDELETE,{"route":"/api/admin/gallery","method":"DELETE"});

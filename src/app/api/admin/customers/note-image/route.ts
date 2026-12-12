import {withCrm} from '@/lib/crm/operation';
import { NextRequest, NextResponse } from 'next/server';
import { isAdminRequest } from '@/lib/adminAuth';
import { saveImage } from '@/lib/crm/media';

async function handlePOST(req: NextRequest) {
    if (!(await isAdminRequest(req))) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    try {
        const file = (await req.formData()).get('file');
        if (!(file instanceof File)) return NextResponse.json({ error: 'Choose an image' }, { status: 400 });
        const image = await saveImage(file, {});
        return NextResponse.json({ url: image.url });
    } catch {
        return NextResponse.json({ error: 'Unable to process this image' }, { status: 400 });
    }
}

export const POST=withCrm(handlePOST,{"route":"/api/admin/customers/note-image","method":"POST"});

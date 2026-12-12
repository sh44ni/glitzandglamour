import {withCrm} from '@/lib/crm/operation';
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { isAdminRequest } from '@/lib/adminAuth';

async function handleGET(req: NextRequest) {
    if (!(await isAdminRequest(req))) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const categories = await prisma.serviceCategory.findMany({ orderBy: { order: 'asc' } });
    return NextResponse.json({ categories });
}

async function handlePATCH(req: NextRequest) {
    if (!(await isAdminRequest(req))) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const { id, ...data } = await req.json();
    if (!id) return NextResponse.json({ error: 'Missing id' }, { status: 400 });
    const category = await prisma.serviceCategory.update({ where: { id }, data });
    return NextResponse.json({ category });
}

export const GET=withCrm(handleGET,{"route":"/api/admin/categories","method":"GET"});
export const PATCH=withCrm(handlePATCH,{"route":"/api/admin/categories","method":"PATCH"});

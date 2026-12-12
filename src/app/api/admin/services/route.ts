import {withCrm} from '@/lib/crm/operation';
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { isAdminRequest } from '@/lib/adminAuth';

async function handleGET(req: NextRequest) {
    if (!(await isAdminRequest(req))) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const services = await prisma.service.findMany({ orderBy: { displayOrder: 'asc' } });
    return NextResponse.json({ services });
}

async function handlePOST(req: NextRequest) {
    if (!(await isAdminRequest(req))) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const data = await req.json();
    const service = await prisma.service.create({ data });
    return NextResponse.json({ service }, { status: 201 });
}

async function handlePATCH(req: NextRequest) {
    if (!(await isAdminRequest(req))) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const { id, ...data } = await req.json();
    const service = await prisma.service.update({ where: { id }, data });
    return NextResponse.json({ service });
}

async function handleDELETE(req: NextRequest) {
    if (!(await isAdminRequest(req))) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const { id } = await req.json();
    await prisma.service.delete({ where: { id } });
    return NextResponse.json({ success: true });
}

export const GET=withCrm(handleGET,{"route":"/api/admin/services","method":"GET"});
export const POST=withCrm(handlePOST,{"route":"/api/admin/services","method":"POST"});
export const PATCH=withCrm(handlePATCH,{"route":"/api/admin/services","method":"PATCH"});
export const DELETE=withCrm(handleDELETE,{"route":"/api/admin/services","method":"DELETE"});

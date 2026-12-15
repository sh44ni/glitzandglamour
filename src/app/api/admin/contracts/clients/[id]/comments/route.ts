import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { withCrm } from '@/lib/crm/operation';
import { operationContext } from '@/lib/crm/context';

type Context = { params: Promise<{ id: string }> };

async function getComments(_request: NextRequest, { params }: Context) {
    const { id } = await params;
    const client = await prisma.specialEventClient.findUnique({ where: { id }, select: { id: true } });
    if (!client) return NextResponse.json({ error: 'Client not found' }, { status: 404 });

    const comments = await prisma.specialEventClientComment.findMany({
        where: { clientId: id },
        orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
    });
    return NextResponse.json({ comments });
}

async function addComment(request: NextRequest, { params }: Context) {
    const { id } = await params;
    const body = await request.json().catch(() => null);
    const text = typeof body?.text === 'string' ? body.text.trim() : '';
    if (!text || text.length > 10000) {
        return NextResponse.json({ error: 'Enter a note of up to 10,000 characters.' }, { status: 400 });
    }
    const actor = operationContext.getStore()?.actor;
    if (!actor?.id || !actor.email || !actor.name) {
        return NextResponse.json({ error: 'Your session has expired. Please sign in again.' }, { status: 401 });
    }
    const client = await prisma.specialEventClient.findUnique({ where: { id }, select: { id: true } });
    if (!client) return NextResponse.json({ error: 'Client not found' }, { status: 404 });

    const comment = await prisma.specialEventClientComment.create({
        data: { clientId: id, text, authorId: actor.id, authorName: actor.name, authorEmail: actor.email },
    });
    return NextResponse.json({ comment }, { status: 201 });
}

export const GET = withCrm(getComments, { route: '/api/admin/contracts/clients/[id]/comments', method: 'GET' });
export const POST = withCrm(addComment, { route: '/api/admin/contracts/clients/[id]/comments', method: 'POST' });

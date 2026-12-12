import {withPublicOperation} from '@/lib/crm/operation';
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { isAgentTyping } from '@/lib/typingState';
import {operationContext} from '@/lib/crm/context';

// Client polls this to check if a human agent has taken over + get new agent messages
async function handleGET(req: NextRequest) {
    try {
        const url = new URL(req.url);
        const conversationId = url.searchParams.get('conversationId');
        const since = url.searchParams.get('since'); // ISO timestamp

        if (!conversationId) {
            return NextResponse.json({ error: 'Missing conversationId' }, { status: 400 });
        }

        const actor=operationContext.getStore()?.actor;
        const conv = await prisma.chatConversation.findUnique({
            where: { id: conversationId,...(actor?.type==='STAFF'?{}:actor?.type==='CUSTOMER'?{userId:actor.id}:{ownerHash:actor?.id||'no-owner'}) },
            select: {
                isTakenOver: true,
                takenOverBy: true,
                takenOverAt: true,
            },
        });

        if (!conv) {
            return NextResponse.json({ error: 'Conversation not found' }, { status: 404 });
        }

        // Get new messages since the client last checked (agent + system messages)
        const whereClause: any = {
            conversationId,
            role: { in: ['agent', 'system'] },
        };
        if (since) {
            whereClause.createdAt = { gt: new Date(since) };
        }

        const newMessages = await prisma.chatMessage.findMany({
            where: whereClause,
            orderBy: { createdAt: 'asc' },
            select: {
                id: true,
                role: true,
                content: true,
                attachments: true,
                createdAt: true,
            },
        });

        // Check if agent is currently typing
        const typingState = isAgentTyping(conversationId);

        return NextResponse.json({
            isTakenOver: conv.isTakenOver,
            agentName: conv.takenOverBy || null,
            takenOverAt: conv.takenOverAt?.toISOString() || null,
            agentTyping: typingState.typing,
            agentTypingName: typingState.agentName,
            newMessages: newMessages.map(m => ({
                id: m.id,
                role: m.role,
                content: m.content,
                attachments: m.attachments,
                createdAt: m.createdAt.toISOString(),
            })),
        });
    } catch (error) {
        console.error('[chat/status] Error:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

export const GET=withPublicOperation(handleGET,{"route":"/api/chat/status","method":"GET"});

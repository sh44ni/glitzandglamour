import {withPublicOperation} from '@/lib/crm/operation';
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { auth } from '@/auth';
import { rateLimit, getClientIp } from '@/lib/rateLimit';
import {
    selectKittyTools,
    executeTool,
    bookingConfirmation,
    type AttributionSavedData,
    type AvailabilityWidgetData,
    type BookingCardData,
} from '@/lib/chatTools';
import { POLICY_FACTS } from '@/lib/studioPolicies';
import { getPacificNow, timeToMinutes } from '@/lib/availability';
import { getSystemPrompt } from '@/lib/kittyPrompt';
import { calendarReply, claimsAvailability, explicitlyRequestedDate, explicitServiceId, isExplicitBookingConfirmation, matchingExplicitServiceIds, mentionsAvailability, requestsMultipleServiceCategories } from '@/lib/kittyGuard';
import { publicMarineBallService } from '@/lib/marineBall';
import { getMobileOrWebUser } from '@/lib/mobileAuth';
import {mayReadImage,readImage} from '@/lib/crm/media';
import {operationContext} from '@/lib/crm/context';
import {
    extractKittyEmote,
    extractUploadKey,
    sanitizeChatAttachments,
} from '@/lib/kittyEmotes';

// Keep a tested default while allowing the protected environment to select a model.
const KITTY_MODEL = 'claude-sonnet-5-5';

// ── Quick reply suggestions based on context ────────────────────────
type QuickReply = { label: string; message: string };

function getQuickReplies(
    reply: string,
    hasBookingCard: boolean,
    toolsUsed: Set<string>,
    availabilityWidget?: AvailabilityWidgetData,
): QuickReply[] {
    const lower = reply.toLowerCase();

    // After booking creation -> offer 1-tap discovery attribution presets
    if (hasBookingCard) {
        return [
            { label: '🔍 Google', message: 'I found you on Google' },
            { label: '📸 Instagram', message: 'I found you on Instagram' },
            { label: '🌐 Facebook', message: 'I found you on Facebook' },
            { label: '🎵 TikTok', message: 'I found you on TikTok' },
            { label: '⭐ Yelp', message: 'I found you on Yelp' },
            { label: '💕 Friend / Word of Mouth', message: 'A friend recommended Glitz & Glamour' },
            { label: '🚶 Walked / Drove By', message: 'I walked or drove by the studio' },
        ];
    }

    // After saving discovery attribution
    if (toolsUsed.has('save_booking_discovery_source')) {
        return [
            { label: '💎 VIP Stamp Card', message: 'How does the VIP stamp card work?' },
            { label: '📍 Studio Directions', message: 'Where is the studio located?' },
            { label: '📞 Contact Jojo', message: "What's Jojo's phone number?" },
        ];
    }

    // After human transfer
    if (toolsUsed.has('transfer_to_human')) {
        return [
            { label: '📞 Call Jojo', message: "What's Jojo's phone number?" },
        ];
    }

    // After availability check
    if (toolsUsed.has('check_availability')) {
        return availabilityWidget?.available
            ? [{ label: '📅 Different Date', message: 'Can I check a different date?' }]
            : [];
    }

    if (lower.includes('which would you like to explore')) {
        return [
            { label: 'Nails & pedicures', message: 'Tell me about nail and pedicure services' },
            { label: 'Hair', message: 'Tell me about hair services' },
            { label: 'Special events', message: 'Tell me about special event services' },
        ];
    }

    // After showing services
    if (toolsUsed.has('get_services')) {
        return [
            { label: '📅 Book Now', message: "I'd like to book an appointment" },
            { label: '🕐 Check Availability', message: 'What times are available?' },
        ];
    }

    // After special events info or mentioning special events (skip generic service-list greetings)
    const mentionsSpecificEvent = /\b(wedding|bridal|quince|prom|bachelorette)\b/i.test(lower);
    const mentionsSpecialEventDirectly =
        lower.includes('special event') && !/\bnails,\s*hair\b/i.test(lower);
    if (toolsUsed.has('get_special_events') || mentionsSpecificEvent || mentionsSpecialEventDirectly) {
        if (lower.includes('wedding') || lower.includes('bridal')) {
            return [
                { label: '👰 Bridal Packages', message: 'What is included in bridal hair and makeup?' },
                { label: '💍 Inquire for Wedding', message: 'How do I submit an inquiry for a wedding?' },
                { label: '📞 Call Jojo', message: "What's Jojo's phone number?" },
            ];
        }
        if (lower.includes('quince')) {
            return [
                { label: '👑 Quinceañera Glam', message: 'Tell me about Quinceañera hair and makeup packages' },
                { label: '👗 Damas & Court', message: 'Do you style damas and court of honor?' },
                { label: '📞 Call Jojo', message: "What's Jojo's phone number?" },
            ];
        }
        return [
            { label: '💍 Inquire Online', message: 'How do I submit a special event inquiry?' },
            { label: '👰 Bridal Glam', message: 'Tell me about bridal hair and makeup' },
            { label: '🚗 On-Location Travel', message: 'Do you travel on-location for events?' },
            { label: '📞 Call Jojo', message: "What's Jojo's phone number?" },
        ];
    }

    // After loyalty info
    if (toolsUsed.has('get_loyalty_info')) {
        return [
            { label: '📅 Book & Earn Stamps', message: "I'd like to book an appointment" },
            { label: '⭐ See Reviews', message: 'What do your clients say about you?' },
        ];
    }

    // After reviews info
    if (toolsUsed.has('get_reviews_summary')) {
        return [
            { label: '📅 Book Now', message: "I'd like to book an appointment" },
            { label: '💅 View Services', message: 'Show me your services' },
        ];
    }

    // Bot is asking for confirmation before booking
    if (lower.includes('should i book') || lower.includes('shall i go ahead') || lower.includes('want me to confirm') || lower.includes('look correct') || lower.includes('look good')) {
        return [
            { label: '✅ Yes, Book It!', message: 'Yes, please book it!' },
            { label: '✏️ Change Something', message: "I'd like to change something" },
        ];
    }

    // Bot is asking about design details / inspo prior to booking
    if (
        lower.includes('inspo') ||
        lower.includes('shape') ||
        lower.includes('nail length') ||
        lower.includes('soak-off') ||
        lower.includes('hair history') ||
        lower.includes('sensitivit')
    ) {
        return [
            { label: '✨ Decide details in person', message: "I'm not sure yet — I'd like to decide details in person with Jojo!" },
        ];
    }

    // Welcome / general
    if (lower.includes('how can i help') || lower.includes('what can i help') || lower.includes('what are you looking for')) {
        return [
            { label: '💅 View Services', message: 'Show me your services' },
            { label: '📅 Available Slots', message: 'When is the next open appointment?' },
            { label: '💍 Special Events', message: 'Tell me about your special event & bridal services' },
            { label: 'ℹ️ Studio Info', message: 'Tell me about the studio' },
        ];
    }

    return [];
}

// ── Anthropic Types & Vision Message Builder ─────────────────────────
type AnthropicImageMediaType = 'image/jpeg' | 'image/png' | 'image/gif' | 'image/webp';

type AnthropicContentBlock =
    | { type: 'text'; text: string }
    | { type: 'image'; source: { type: 'base64'; media_type: AnthropicImageMediaType; data: string } }
    | { type: 'thinking'; thinking: string; signature?: string }
    | { type: 'redacted_thinking'; data: string }
    | { type: 'tool_use'; id: string; name: string; input: Record<string, unknown> }
    | { type: 'tool_result'; tool_use_id: string; content: string };

type AnthropicMessage = {
    role: 'user' | 'assistant';
    content: string | AnthropicContentBlock[];
};

type IncomingChatMessage = {
    role: string;
    content: string;
    attachments?: unknown;
};

const MAX_VISION_IMAGES = 4;
const MAX_VISION_TOTAL_BYTES = 4 * 1024 * 1024; // 4MB aggregate raw buffer ceiling

function inferMediaType(url: string, contentType?: string): AnthropicImageMediaType {
    const ct = (contentType || '').toLowerCase();
    if (ct === 'image/jpeg' || ct === 'image/jpg') return 'image/jpeg';
    if (ct === 'image/png') return 'image/png';
    if (ct === 'image/gif') return 'image/gif';
    if (ct === 'image/webp') return 'image/webp';
    const lower = url.toLowerCase();
    if (lower.endsWith('.jpg') || lower.endsWith('.jpeg')) return 'image/jpeg';
    if (lower.endsWith('.png')) return 'image/png';
    if (lower.endsWith('.gif')) return 'image/gif';
    return 'image/webp';
}

async function buildAnthropicMessagesWithVision(rawMessages: IncomingChatMessage[],request:Request): Promise<{
    apiMessages: AnthropicMessage[];
    conversationInspoUrls: string[];
    visibleImageUrls: string[];
}> {
    // 1. Collect all sanitized inspo URLs across the conversation (unique, max 5)
    const perMessageAttachments = rawMessages.map((m) =>
        m.role === 'user' ? sanitizeChatAttachments(m.attachments, 4) : []
    );

    const allUniqueUrls: string[] = [];
    const seenAll = new Set<string>();
    for (const list of perMessageAttachments) {
        for (const url of list) {
            if (seenAll.has(url)) continue;
            seenAll.add(url);
            allUniqueUrls.push(url);
        }
    }
    const conversationInspoUrls = allUniqueUrls.slice(0, 5);

    // 2. Hydrate only the most recent 4 images from MinIO for Claude Vision
    const visionUrls = allUniqueUrls.slice(-MAX_VISION_IMAGES);
    const hydratedImages = new Map<string, { media_type: AnthropicImageMediaType; data: string }>();

    if (visionUrls.length > 0) {
        const fetched = await Promise.all(
            visionUrls.map(async (url) => {
                const key = extractUploadKey(url);
                if (!key) return null;
                if(!(await mayReadImage(request,key)).allowed)return null;
                const obj=await readImage(key).catch(()=>null);
                if(!obj||obj.body.length===0)return null;
                return {url,buffer:Buffer.from(obj.body),contentType:obj.type};
            })
        );

        let runningBytes = 0;
        for (const item of fetched) {
            if (!item) continue;
            if (runningBytes + item.buffer.length > MAX_VISION_TOTAL_BYTES) continue;
            runningBytes += item.buffer.length;
            hydratedImages.set(item.url, {
                media_type: inferMediaType(item.url, item.contentType),
                data: item.buffer.toString('base64'),
            });
        }
    }

    // 3. Assemble alternating user/assistant messages with multimodal image blocks
    const out: AnthropicMessage[] = [];
    for (let i = 0; i < rawMessages.length; i++) {
        const m = rawMessages[i];
        if (m.role !== 'user' && m.role !== 'assistant') continue;

        const text = typeof m.content === 'string' ? m.content.trim() : '';
        const attachments = perMessageAttachments[i];
        if (!text && attachments.length === 0) continue;

        // Anthropic Messages API requires the first message to use the 'user' role
        if (out.length === 0 && m.role !== 'user') continue;

        if (m.role === 'user' && attachments.length > 0) {
            const blocks: AnthropicContentBlock[] = [];
            const fallbackRefs: string[] = [];

            for (const url of attachments) {
                const img = hydratedImages.get(url);
                if (img) {
                    blocks.push({
                        type: 'image',
                        source: { type: 'base64', media_type: img.media_type, data: img.data },
                    });
                } else {
                    fallbackRefs.push(url);
                }
            }

            const refNote = fallbackRefs.length > 0 ? `\n[Uploaded inspo photo URL(s): ${fallbackRefs.join(', ')}]` : '';
            const combinedText = `${text || 'Shared inspiration photo(s).'}${refNote}`.trim();
            blocks.push({ type: 'text', text: combinedText });

            const prev = out[out.length - 1];
            if (prev && prev.role === 'user') {
                const prevBlocks: AnthropicContentBlock[] =
                    typeof prev.content === 'string'
                        ? [{ type: 'text', text: prev.content }]
                        : prev.content;
                prev.content = [...prevBlocks, ...blocks];
            } else {
                out.push({ role: 'user', content: blocks });
            }
            continue;
        }

        const prev = out[out.length - 1];
        if (prev && prev.role === m.role) {
            if (typeof prev.content === 'string') {
                prev.content = `${prev.content}\n\n${text}`;
            } else {
                prev.content.push({ type: 'text', text });
            }
        } else {
            out.push({ role: m.role, content: text });
        }
    }

    return { apiMessages: out, conversationInspoUrls, visibleImageUrls: [...hydratedImages.keys()] };
}

// ── Main handler ─────────────────────────────────────────────────────
async function handlePOST(req: NextRequest) {
    const startedAt = Date.now();
    const deadline=startedAt+80_000;
    let providerRounds = 0;
    let inputTokens = 0;
    let outputTokens = 0;
    let toolCalls = 0;
    let retainedConversationId: string | undefined;
    let acknowledgedBooking: BookingCardData | undefined;
    try {
        const ip = getClientIp(req);
        const rl = rateLimit(ip, 'chat', { limit: 40, windowMs: 60 * 60 * 1000 });
        if (!rl.ok) {
            return NextResponse.json(
                { error: 'Too many messages. Please try again later.' },
                { status: 429, headers: { 'Retry-After': String(Math.ceil((rl.resetAt - Date.now()) / 1000)) } }
            );
        }

        const body = await req.json();
        const { messages, conversationId, guestName } = body;

        if (!messages || !Array.isArray(messages)) {
            return NextResponse.json({ error: 'Invalid messages format' }, { status: 400 });
        }
        const latestUserMessage = messages[messages.length - 1] as IncomingChatMessage | undefined;
        const latestAttachments = latestUserMessage?.role === 'user'
            ? sanitizeChatAttachments(latestUserMessage.attachments, 4) : [];
        const latestText = typeof latestUserMessage?.content === 'string' ? latestUserMessage.content.trim() : '';
        const policyIntent = /\b(?:late|lateness|cancellations?|cancel|reschedule|retainer|deposit|policy|policies|late fee|refund)\b/i.test(latestText)
            && !/\b(?:available|availability|openings?|slots?|tomorrow|today|mañana|hoy)\b/i.test(latestText);
        if (latestUserMessage?.role !== 'user' || (!latestText && !latestAttachments.length)) {
            return NextResponse.json({ error: 'No user message provided.' }, { status: 400 });
        }

        const actor=operationContext.getStore()?.actor;
        // A conversation ID alone is not permission to append to its transcript.
        const [session, existingConv] = await Promise.all([
            Promise.resolve().then(() => auth()).catch(() => null),
            conversationId
                ? prisma.chatConversation.findUnique({
                    where: { id: conversationId,...(actor?.type==='STAFF'?{}:actor?.type==='CUSTOMER'?{userId:actor.id}:{ownerHash:actor?.id||'no-owner'}) },
                    select: { id: true, isTakenOver: true, takenOverBy: true, lastBookingId: true },
                }).catch(() => null)
                : Promise.resolve(null),
        ]);

        const mobileUser = await getMobileOrWebUser(req, session?.user?.email);
        let dbUser: { id: string; name: string; email: string } | null = null;
        let finalUserName = guestName || null;

        if (mobileUser) {
            dbUser = await prisma.user.findUnique({
                where: { id: mobileUser.id },
                select: { id: true, name: true, email: true },
            });
            if (dbUser?.name) finalUserName = dbUser.name.split(' ')[0];
        }

        // Conversation tracking
        let currentConversationId: string | undefined = existingConv?.id;
        if (!currentConversationId) {
            const newConv = await prisma.chatConversation.create({
                data: { userId: dbUser?.id || null, guestName: dbUser ? null : finalUserName,ownerHash:actor?.type==='GUEST'?actor.id:null },
            });
            currentConversationId = newConv.id;
        }

        // Only a confirmation we actually saved for this owned conversation is
        // proof of what the customer was shown; client-supplied history is not.
        const previousMessages = await prisma.chatMessage.findMany({
            where: { conversationId: currentConversationId },
            orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
            select: { role: true, content: true, createdAt: true },
            take: 4,
        });
        const previousMessage = previousMessages[0];
        const previousUser = previousMessages.find(message => message.role === 'user');
        const previousUserText = previousUser && Date.now() - previousUser.createdAt.getTime() < 15 * 60_000 ? previousUser.content : '';
        const serviceIntentText = /\b(?:only|just|instead|solo|solamente)\b/i.test(latestText) ? latestText : `${previousUserText} ${latestText}`;

        // Capture the customer's request before calling any external AI service.
        // A provider outage must not erase the lead from the admin transcript.
        await prisma.$transaction([
            prisma.chatMessage.create({ data: {
                conversationId: currentConversationId!, role: 'user',
                content: latestText || '📷 Uploaded inspiration photo(s)', attachments: latestAttachments,
            } }),
            prisma.chatConversation.update({ where: { id: currentConversationId }, data: { updatedAt: new Date() } }),
        ]);
        retainedConversationId = currentConversationId;
        const unavailable = async () => {
            console.warn('[chat] turn', { elapsedMs: Date.now() - startedAt, providerRounds, inputTokens, outputTokens, toolCalls, outcome: 'provider_unavailable' });
            const error = "Kitty's AI service is temporarily unavailable. Your message has been saved for the studio. Please book directly at https://www.glitzandglamours.com/book or call (760) 290-5910. This message did not create a booking.";
            await prisma.chatMessage.create({ data: { conversationId: currentConversationId!, role: 'system', content: error } });
            return NextResponse.json({ error, conversationId: currentConversationId }, { status: 503 });
        };

        // ── Check if conversation is taken over by a human agent ─────
        if (existingConv?.isTakenOver) {
            return NextResponse.json({
                reply: null,
                emote: 'happy',
                conversationId: currentConversationId,
                userName: finalUserName,
                bookingCard: null,
                attributionSaved: null,
                quickReplies: [],
                isTakenOver: true,
                agentName: existingConv.takenOverBy || 'Team Member',
            });
        }

        // Resolve the provider configuration from the protected environment.
        const apiKey = process.env.ANTHROPIC_API_KEY;
        const configuredModel = process.env.ANTHROPIC_MODEL?.trim();
        const model = configuredModel && /^[a-zA-Z0-9._-]{1,100}$/.test(configuredModel) ? configuredModel : KITTY_MODEL;

        if (!apiKey) {
            console.error('[chat] Missing ANTHROPIC_API_KEY');
            return unavailable();
        }

        // Build normalized alternating message history with Vision image blocks
        const { apiMessages, conversationInspoUrls, visibleImageUrls } = await buildAnthropicMessagesWithVision(messages,req);
        if (apiMessages.length === 0) {
            return NextResponse.json({ error: 'No user message provided.' }, { status: 400 });
        }

        // ── Function calling loop (max 5 tool calls per turn) ────────
        let bookingCard: BookingCardData | undefined;
        let attributionSaved: AttributionSavedData | undefined;
        let availabilityWidget: AvailabilityWidgetData | undefined;
        let rawReply = '';
        let bookingReview = false;
        let multiServiceHandoff = false;
        let transferInitiated = false;
        const imageUnavailable = latestAttachments.some(url => !visibleImageUrls.includes(url))
            || (/\b(?:my|this|the)\s+(?:photo|picture|image)\b|\bwhat (?:do|can) you see\b/i.test(latestText) && visibleImageUrls.length === 0);
        let providerFailed = false;
        let catalogPrices: { id: string; name: string; priceLabel: string }[] = [];
        let eventPricing: string | undefined;
        const MAX_TOOL_ROUNDS = 5;
        const toolsUsed = new Set<string>();
        const systemPrompt = getSystemPrompt(finalUserName);
        const anthropicTools = selectKittyTools(`${previousUserText} ${latestText}`, Boolean(existingConv?.lastBookingId)).map(tool => ({ name: tool.function.name, description: tool.function.description, input_schema: tool.function.parameters }));
        let intentServices: { id: string; name: string; slug: string | null }[] | undefined;
        const getIntentServices = async () => intentServices ??= (await prisma.service.findMany({ where: { isActive: true }, select: { id: true, name: true, slug: true } })).map(publicMarineBallService);
        const multipleServices = async () => requestsMultipleServiceCategories(serviceIntentText)
            || (/\b(?:and|plus|with|y|más)\b|&/i.test(serviceIntentText) && matchingExplicitServiceIds(serviceIntentText, await getIntentServices()).length > 1);

        if (imageUnavailable) rawReply = '[emote:apologetic] I can’t view that photo right now. Could you describe the look or try uploading it again?';

        const broadServices = /\b(?:services|servicios)\b/i.test(latestText)
            && /\b(?:what|which|show|list|tell|offer|have|qué|cuales|cuáles|ofrecen)\b/i.test(latestText)
            && !/\b(?:nails?|manicure|pedicure|hair|facial|wax|lash|event|bridal|wedding|prom|quince|uñas|cabello)\b/i.test(latestText)
            && !/\b(?:book|booking|appointment|slots?|times?|tomorrow|today|cita|reservar|mañana|hoy)\b/i.test(latestText);
        if (!rawReply && broadServices) {
            rawReply = /[¿¡ñ]|\b(?:servicios|qué|cuáles|ofrecen)\b/i.test(latestText)
                ? '[emote:happy] Ofrecemos uñas, pedicuras, cabello, depilación, faciales y maquillaje para eventos. ¿Cuál te interesa?'
                : '[emote:happy] We offer nails, pedicures, hair, waxing, facials and special-event glam. Which would you like to explore?';
        }
        const paymentQuestion = /\b(?:payment|payments|pay|venmo|zelle|cash\s*app|square|apple\s*pay|pago|pagar)\b/i.test(latestText)
            && !/\b(?:pay\s+(?:a|the|my)\s+(?:late|cancellation)\s+fee)\b/i.test(latestText);
        if (!rawReply && paymentQuestion) {
            const spanish = /[¿¡ñ]|\b(?:pago|pagar)\b/i.test(latestText);
            rawReply = spanish
                ? '[emote:happy] Aceptamos efectivo, Cash App, Venmo, Zelle y tarjetas de crédito o débito.'
                : '[emote:happy] We accept cash, Cash App, Venmo, Zelle and credit or debit cards.';
        }

        // Route unambiguous service/date requests to the calendar ourselves.
        // Unknown names and dates stay with the assistant for clarification.
        if (!rawReply && !policyIntent && !isExplicitBookingConfirmation(latestText) && (mentionsAvailability(latestText) || mentionsAvailability(previousUserText))) {
            const now = getPacificNow();
            const dateCorrectionWithoutDate = /\b(?:another|different|change|otro|otra)\b.*\b(?:date|day|fecha|día)\b/i.test(latestText);
            const explicitDate = explicitlyRequestedDate(latestText, now.today)
                || (!dateCorrectionWithoutDate ? explicitlyRequestedDate(previousUserText, now.today) : null)
                || (/\bnext\s+(?:available|opening|open|appointment)\b/i.test(latestText) ? now.today : null);
            if (await multipleServices()) {
                multiServiceHandoff = true;
                rawReply = '[emote:thinking] For multiple services, please book at https://www.glitzandglamours.com/book or call (760) 290-5910 so we can allow enough time for each one.';
            } else if (explicitDate) {
                const selection = latestText.match(/^I would like to book on (\d{4}-\d{2}-\d{2}) at (\d{1,2}:\d{2}\s*(?:AM|PM))$/i);
                const previousWasCalendar = previousMessage?.role === 'assistant' && /^(?:Here are the available times for|Estos son los horarios disponibles para) /i.test(previousMessage.content);
                const serviceTexts = selection && previousWasCalendar ? [previousMessage.content, latestText, previousUserText] : [latestText, previousUserText];
                const services = await getIntentServices();
                const serviceId = explicitServiceId(serviceTexts, services);
                if (serviceId) {
                    toolCalls++;
                    const result = await executeTool('check_availability', { date: explicitDate, serviceId }, {});
                    const grounded = calendarReply(result.result, result.availabilityWidget, latestText, now.today);
                    toolsUsed.add('check_availability');
                    availabilityWidget = grounded.widget;
                    rawReply = `[emote:happy] ${grounded.reply}`;
                    if (selection && previousWasCalendar && grounded.widget?.date === selection[1]) {
                        const selected = grounded.widget.slots.find(slot => slot.available && timeToMinutes(slot.time) === timeToMinutes(selection[2]));
                        if (selected) {
                            const serviceName = services.find(service => service.id === serviceId)?.name || 'that service';
                            availabilityWidget = undefined;
                            rawReply = `[emote:happy] ${selected.time} is available for ${serviceName} on ${grounded.widget.formattedDate}. What is your full name?`;
                        } else {
                            rawReply = '[emote:apologetic] That time is no longer available. Please choose another opening below.';
                        }
                    }
                }
            }
        }

        toolRounds: for (let round = 0; round < MAX_TOOL_ROUNDS && !rawReply; round++) {
            if(Date.now()>=deadline){providerFailed=true;break;}
            const response = await fetch('https://api.anthropic.com/v1/messages', {
                method: 'POST',
                headers: {
                    'x-api-key': apiKey,
                    'anthropic-version': '2023-06-01',
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    model,
                    max_tokens: 512,
                    output_config: { effort: 'low' },
                    system: systemPrompt,
                    messages: apiMessages,
                    tools: anthropicTools,
                }),
                signal: AbortSignal.timeout(Math.max(1,Math.min(30_000,deadline-Date.now()))),
            }).catch(() => null);
            providerRounds++;

            if (!response?.ok) {
                console.error('[chat] AI service unavailable', { model, status: response?.status ?? 'network_or_timeout' });
                providerFailed = true;
                break;
            }

            const data = await response.json();
            if (Number.isFinite(data.usage?.input_tokens)) inputTokens += data.usage.input_tokens;
            if (Number.isFinite(data.usage?.output_tokens)) outputTokens += data.usage.output_tokens;
            const contentBlocks: AnthropicContentBlock[] = Array.isArray(data.content) ? data.content : [];
            if (contentBlocks.length === 0) {
                providerFailed = true;
                break;
            }

            const toolUseBlocks = contentBlocks.filter(
                (b): b is Extract<AnthropicContentBlock, { type: 'tool_use' }> => b.type === 'tool_use'
            );

            // If the model wants to call tools
            if (toolUseBlocks.length > 0) {
                apiMessages.push({
                    role: 'assistant',
                    content: contentBlocks,
                });

                const toolResultBlocks: AnthropicContentBlock[] = [];

                for (const toolCall of toolUseBlocks) {
                    const fnName = toolCall.name;
                    toolsUsed.add(fnName);
                    let fnArgs: Record<string, unknown> =
                        toolCall.input && typeof toolCall.input === 'object' ? toolCall.input : {};

                    if (fnName === 'get_special_events') {
                        const eventMention = /\b(?:marine|marines|corps|wedding|bride|bridal|quince|quinceanera|quinceañera|prom|homecoming|gala|sweet.?16|birthday|mobile|on.location|travel)\b/i;
                        const requestedEvent = eventMention.test(latestText) ? latestText : eventMention.test(previousUserText) ? previousUserText : '';
                        fnArgs = { eventType: requestedEvent };
                    }

                    if ((fnName === 'check_availability' || fnName === 'create_booking') && await multipleServices()) {
                        multiServiceHandoff = true;
                        rawReply = '[emote:thinking] For multiple services, please book at https://www.glitzandglamours.com/book or call (760) 290-5910 so we can allow enough time for each one.';
                        break toolRounds;
                    }

                    if (fnName === 'create_booking') {
                        const review = await bookingConfirmation(fnArgs);
                        if (review.error || !review.text || !review.normalized) {
                            rawReply = `[emote:thinking] ${review.error || 'Please check the booking details with the studio.'}`;
                            break toolRounds;
                        }
                        const affirmative = isExplicitBookingConfirmation(latestText);
                        if (!affirmative || previousMessage?.role !== 'assistant' || previousMessage.content !== review.text) {
                            const isCorrection = previousMessage?.role === 'assistant' && previousMessage.content === review.text && /\b(?:no|change|different|instead|wrong|cambiar|otro|otra)\b/i.test(latestText);
                            rawReply = isCorrection ? '[emote:thinking] Of course. What would you like to change?' : `[emote:thinking] ${review.text}`;
                            bookingReview = true;
                            break toolRounds;
                        }
                        fnArgs = review.normalized;
                    }

                    toolCalls++;
                    const toolResult = await executeTool(fnName, fnArgs, {
                        userId: dbUser?.id || null,
                        ip,
                        conversationId: currentConversationId,
                        conversationInspoUrls,
                    });

                    if (fnName === 'get_services' || fnName === 'get_special_events') {
                        try {
                            const result = JSON.parse(toolResult.result) as { services?: typeof catalogPrices; pricing?: unknown; bookingAndInquiry?: { pricing?: unknown } };
                            if (Array.isArray(result.services)) catalogPrices = result.services.filter(service => typeof service.id === 'string' && typeof service.name === 'string' && typeof service.priceLabel === 'string');
                            const price = result.bookingAndInquiry?.pricing ?? result.pricing;
                            if (typeof price === 'string') eventPricing = price;
                        } catch { /* Missing or invalid tool data cannot support a price claim. */ }
                    }

                    if (fnName === 'check_availability') {
                        let checkedId: string | undefined;
                        try { checkedId = (JSON.parse(toolResult.result) as { serviceChecked?: { id?: string } }).serviceChecked?.id; } catch { /* Invalid tool results fail closed below. */ }
                        const intendedId = explicitServiceId([latestText, previousUserText], await getIntentServices());
                        const grounded = intendedId && checkedId && intendedId !== checkedId
                            ? { reply: 'I want to check the right service. Which service would you like?', widget: undefined }
                            : calendarReply(toolResult.result, toolResult.availabilityWidget, latestText, getPacificNow().today);
                        availabilityWidget = grounded.widget;
                        rawReply = `[emote:happy] ${grounded.reply}`;
                        break toolRounds;
                    }

                    if (fnName === 'transfer_to_human') {
                        try { transferInitiated = (JSON.parse(toolResult.result) as { success?: boolean }).success === true; } catch { transferInitiated = false; }
                        rawReply = transferInitiated
                            ? '[emote:thinking] I’ve requested a team member. For immediate help, call or text (760) 290-5910.'
                            : '[emote:apologetic] I couldn’t notify the team through chat. Please call or text (760) 290-5910.';
                        break toolRounds;
                    }

                    if (toolResult.bookingCard) {
                        bookingCard = toolResult.bookingCard;
                        acknowledgedBooking = toolResult.bookingCard;
                        availabilityWidget = undefined;
                        rawReply = '[emote:celebrate] Your booking request is saved and is pending studio confirmation. How did you hear about us?';
                        break toolRounds;
                    }
                    if (fnName === 'create_booking') {
                        let errorMessage = 'I could not submit that request. Please contact the studio before trying again.';
                        try {
                            const result = JSON.parse(toolResult.result) as { error?: unknown; conflict?: boolean; blocked?: boolean; fullyUnavailable?: boolean };
                            if (result.conflict || result.blocked || result.fullyUnavailable) errorMessage = 'That time is no longer available. Please choose another opening.';
                            else if (typeof result.error === 'string') errorMessage = result.error;
                        } catch { /* Keep the safe fallback. */ }
                        availabilityWidget = toolResult.availabilityWidget
                            ? { ...toolResult.availabilityWidget, slots: toolResult.availabilityWidget.slots.filter(slot => slot.available) }
                            : undefined;
                        bookingReview = true;
                        rawReply = `[emote:apologetic] ${errorMessage}`;
                        break toolRounds;
                    }
                    if (toolResult.attributionSaved) {
                        attributionSaved = toolResult.attributionSaved;
                    }
                    if (toolResult.availabilityWidget) {
                        availabilityWidget = toolResult.availabilityWidget;
                    }

                    toolResultBlocks.push({
                        type: 'tool_result',
                        tool_use_id: toolCall.id,
                        content: toolResult.result,
                    });
                }

                apiMessages.push({
                    role: 'user',
                    content: toolResultBlocks,
                });

                continue;
            }

            // No tool calls — extract the final text response
            rawReply = contentBlocks
                .filter((b): b is Extract<AnthropicContentBlock, { type: 'text' }> => b.type === 'text')
                .map((b) => b.text)
                .join('\n')
                .trim();
            break;
        }

        if (providerFailed && !bookingCard) return unavailable();
        const pricingQuestion = /\b(?:price|prices|pricing|cost|costs|how much|cuánto|cuánto cuesta|precio|precios|cuesta)\b/i.test(latestText);
        if (pricingQuestion && !imageUnavailable && !broadServices && !bookingCard && !bookingReview && !multiServiceHandoff && !toolsUsed.has('check_availability')) {
            const serviceId = explicitServiceId([latestText, previousUserText], catalogPrices.map(service => ({ ...service, slug: null })));
            const service = catalogPrices.find(item => item.id === serviceId);
            if (/\b(?:late|lateness)\b/i.test(latestText) && /\b(?:nails?|manicure|pedicure)\b/i.test(latestText)) rawReply = '[emote:thinking] Nail appointments have a 10-minute grace period, then a $10 late fee. After 15 minutes, the appointment may be canceled.';
            else if (/\b(?:late|lateness)\b/i.test(latestText) && /\b(?:hair|makeup|event|bridal)\b/i.test(latestText)) rawReply = '[emote:thinking] Hair and makeup appointments have a 10-minute grace period, then a $15 late fee. After 20 minutes, the appointment may be canceled.';
            else if (/\b(?:retainer|deposit)\b/i.test(latestText)) rawReply = '[emote:thinking] Jojo confirms the retainer amount when you book.';
            else if (service) rawReply = `[emote:happy] ${service.name}: ${service.priceLabel}. Would you like to book?`;
            else if (eventPricing) rawReply = `[emote:happy] ${eventPricing}`;
            else rawReply = '[emote:thinking] I couldn’t verify that price. Which service would you like to ask the studio about?';
        }
        const amounts = rawReply.match(/\$\s*\d+(?:\.\d{1,2})?|\b\d+(?:\.\d{1,2})?\s*(?:dollars?|USD)\b/gi) || [];
        if (amounts.length && !bookingCard && !bookingReview) {
            const selectedId = explicitServiceId([latestText, previousUserText], catalogPrices.map(service => ({ ...service, slug: null })));
            let evidence = `${catalogPrices.find(service => service.id === selectedId)?.priceLabel || ''} ${eventPricing || ''}`;
            if (/\b(?:late|fee|policy|cancell|removal)\b/i.test(latestText) && !/\b(?:retainer|deposit)\b/i.test(latestText)) {
                if (/\b(?:nails?|manicure|pedicure)\b/i.test(latestText)) evidence += ` ${POLICY_FACTS.find(fact => fact.startsWith('NAIL SERVICES:')) || ''}`;
                if (/\b(?:hair|makeup|event|bridal)\b/i.test(latestText)) evidence += ` ${POLICY_FACTS.find(fact => fact.startsWith('HAIRSTYLING & MAKEUP')) || ''}`;
                if (/\b(?:lash|lashes)\b/i.test(latestText)) evidence += ` ${POLICY_FACTS.find(fact => fact.startsWith('LASHES:')) || ''}`;
            }
            const amountNumbers = (value: string) => (value.match(/\$\s*\d+(?:\.\d{1,2})?|\b\d+(?:\.\d{1,2})?\s*(?:dollars?|USD)\b/gi) || []).map(item => item.replace(/[^\d.]/g, ''));
            const allowed = new Set(amountNumbers(evidence));
            if (amounts.some(amount => !allowed.has(amount.replace(/[^\d.]/g, '')))) {
                rawReply = '[emote:thinking] I don’t have a confirmed amount for that. The studio can help at (760) 290-5910.';
            }
        }
        const unverifiedSlotClaim = claimsAvailability(rawReply) && /\b(?:appointment|slots?|times?|calendar|am|pm|citas?|agenda|espacio)\b/i.test(rawReply);
        const dateOrTimeFollowup = Boolean(explicitlyRequestedDate(latestText, getPacificNow().today)) || /\b(?:at|after|before|around|a las)\s+\d{1,2}\b/i.test(latestText);
        if (!bookingCard && !bookingReview && !multiServiceHandoff && !imageUnavailable && !broadServices && !paymentQuestion && !toolsUsed.has('check_availability') && !toolsUsed.has('transfer_to_human') && ((!policyIntent && (mentionsAvailability(latestText) || dateOrTimeFollowup)) || unverifiedSlotClaim)) {
            rawReply = /[¿¡ñ]|\b(?:cita|disponible|disponibilidad|mañana|hoy|horario|reservar)\b/i.test(latestText)
                ? '[emote:thinking] ¿Qué servicio y fecha quieres que consulte?'
                : '[emote:thinking] Which service and date would you like me to check?';
        }
        if (!bookingCard && /\b(?:your (?:appointment|booking|request) (?:is|has been) (?:booked|confirmed|scheduled|saved)|(?:i(?:'ve| have) (?:booked|confirmed|scheduled|saved) (?:your|it)))\b/i.test(rawReply)) {
            rawReply = "[emote:thinking] I haven't submitted a booking yet. Which service and date would you like?";
        }
        const extracted = extractKittyEmote(
            rawReply || "[emote:apologetic] I'm sorry, I got a bit tangled up! 🐱 Could you try asking me again?"
        );
        const reply = extracted.text || "I'm sorry, I got a bit tangled up! 🐱 Could you try asking me again?";
        const emote = bookingCard
            ? 'celebrate'
            : attributionSaved && extracted.emote === 'happy'
                ? 'love'
                : extracted.emote;

        // Save to DB (strip any [emote:...] tag before storing)
        if (currentConversationId && latestUserMessage?.role === 'user') {
            await prisma.chatMessage.create({ data: { conversationId: currentConversationId, role: 'assistant', content: reply } });
        }

        // Generate quick reply suggestions
        const quickReplies = getQuickReplies(reply, !!bookingCard, toolsUsed, availabilityWidget);

        // Operational counts only: no message text, names, contact details or tool arguments.
        console.info('[chat] turn', { elapsedMs: Date.now() - startedAt, providerRounds, inputTokens, outputTokens, toolCalls, outcome: bookingCard ? 'booking_pending' : availabilityWidget ? 'availability' : toolsUsed.has('transfer_to_human') ? 'handoff' : 'reply' });

        return NextResponse.json({
            reply,
            emote,
            conversationId: currentConversationId,
            userName: finalUserName,
            bookingCard: bookingCard || null,
            attributionSaved: attributionSaved || null,
            availabilityWidget: bookingCard ? null : (availabilityWidget || null),
            quickReplies,
            transferInitiated,
            isTakenOver: false,
            agentName: null,
        });
    } catch (error) {
        const serialization = Boolean(error && typeof error === 'object' && 'code' in error && error.code === 'P2034');
        if (serialization) console.warn('[chat] Reservation conflict');
        else console.error('[chat] Error:', error);
        if (acknowledgedBooking) {
            return NextResponse.json({
                reply: 'Your booking request was saved. The studio will contact you to finalize the price and retainer. Please do not submit the same request again.',
                conversationId: retainedConversationId, bookingCard: acknowledgedBooking,
                emote: 'celebrate', quickReplies: [], isTakenOver: false,
            });
        }
        if (serialization) {
            return NextResponse.json({ error: 'Availability changed while the request was being saved. Please check the available times again.', conversationId: retainedConversationId }, { status: 409 });
        }
        return NextResponse.json({
            error: retainedConversationId
                ? 'Your message was saved, but Kitty could not finish. Please book directly at https://www.glitzandglamours.com/book or contact the studio before retrying a booking request.'
                : 'Kitty could not save your message. Please book directly at https://www.glitzandglamours.com/book or call (760) 290-5910.',
            conversationId: retainedConversationId,
        }, { status: 500 });
    }
}

export const POST=withPublicOperation(handlePOST,{"route":"/api/chat","method":"POST"});

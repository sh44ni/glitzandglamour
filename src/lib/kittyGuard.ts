import { addDaysYmd, normalizeDateYmd } from './availability';
import type { AvailabilityWidgetData } from './chatTools';

export function explicitlyRequestedDate(text: string, today: string): string | null {
    const iso = text.match(/\b\d{4}[-/]\d{1,2}[-/]\d{1,2}\b/);
    if (iso) return normalizeDateYmd(iso[0]);
    const named = text.match(/\b(january|february|march|april|may|june|july|august|september|october|november|december)\s+(\d{1,2})(?:,?\s+(\d{4}))?\b/i);
    if (named) {
        const months = ['january','february','march','april','may','june','july','august','september','october','november','december'];
        const month = months.indexOf(named[1].toLowerCase()) + 1;
        let year = named[3] ? Number(named[3]) : Number(today.slice(0, 4));
        let date = normalizeDateYmd(`${year}-${month}-${named[2]}`);
        if (date && !named[3] && date < today) { year++; date = normalizeDateYmd(`${year}-${month}-${named[2]}`); }
        return date;
    }
    if (/\b(?:tomorrow|mañana)\b/i.test(text)) return addDaysYmd(today, 1);
    if (/\b(?:today|hoy)\b/i.test(text)) return today;
    return null;
}

export function isExplicitBookingConfirmation(text: string): boolean {
    return /^(?:yes(?:,?\s+please)?(?:\s+book(?:\s+it)?)?|yes,?\s+please\s+book\s+it|confirm(?:\s+(?:the|my)\s+booking)?|correct|sí|si|sí,?\s+por\s+favor|si,?\s+por\s+favor)[!.\s]*$/i.test(text.trim());
}

export function mentionsAvailability(text: string): boolean {
    return /\b(?:available|availability|opening|openings|slots?|free|fit me|come in|appointment|book|tomorrow|today|earlier|later|disponible|disponibilidad|cita|reservar|mañana|hoy)\b/i.test(text) || /\b(?:come|visit|arrive)\b.*\b(?:monday|tuesday|wednesday|thursday|friday|saturday|sunday|weekend)\b/i.test(text) || /\b\d{1,2}(?::\d{2})?\s*(?:am|pm)\b/i.test(text);
}

export function claimsAvailability(text: string): boolean {
    return /\b(?:available|availability|opening|openings|slots?|free|fit you|works for you|we can do|you can come|we have time|space at|disponible|disponibilidad|hay espacio)\b/i.test(text) || /\b\d{1,2}(?::\d{2})?\s*(?:am|pm)\b/i.test(text) || /\b\d{1,2}:\d{2}\b/.test(text);
}

export function requestsMultipleServiceCategories(text: string): boolean {
    if (!/\b(?:and|plus|with|y|más)\b|&/i.test(text)) return false;
    const groups = [
        /\b(?:nails?|manicure|gel\s*x|acrylic)\b/i,
        /\b(?:pedicure|pedicures|pedi)\b/i,
        /\b(?:hair|haircut|balayage|color|colour)\b/i,
        /\b(?:wax|waxing)\b/i,
        /\b(?:facial|facials)\b/i,
        /\b(?:lashes|lash\s+extensions)\b/i,
    ];
    return groups.filter(pattern => pattern.test(text)).length > 1;
}

/** Match only a complete live service name or ID; ambiguous names need clarification. */
type NamedService = { id: string; name: string; slug: string | null };
export function matchingExplicitServiceIds(text: string, services: NamedService[]): string[] {
    const normalize = (value: string) => ` ${value.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, ' ').trim()} `;
    const haystack = normalize(text);
    return services.filter(service => [service.name, service.id, service.slug || ''].some(value => {
        const needle = normalize(value);
        return needle.trim().length >= 4 && haystack.includes(needle);
    })).map(service => service.id);
}

export function explicitServiceId(textsNewestFirst: string[], services: NamedService[]): string | null {
    for (const text of textsNewestFirst) {
        const matches = matchingExplicitServiceIds(text, services);
        if (matches.length === 1) return matches[0];
        if (matches.length > 1) return null;
    }
    return null;
}

type CalendarResult = { date?: string; available?: boolean; error?: string; serviceChecked?: { name?: string }; nextAvailableDate?: { date?: string } };
export function calendarReply(rawResult: string, widget: AvailabilityWidgetData | undefined, requestedText: string, today: string): { reply: string; widget?: AvailabilityWidgetData } {
    const spanish = /[¿¡ñ]|\b(?:cita|disponible|disponibilidad|mañana|hoy|horario|reservar)\b/i.test(requestedText);
    let data: CalendarResult;
    try { data = JSON.parse(rawResult) as CalendarResult; } catch { return { reply: spanish ? 'No pude consultar el calendario. Llama al estudio al (760) 290-5910.' : "I couldn't check the calendar just now. Please call the studio at (760) 290-5910." }; }
    const requestedDate = explicitlyRequestedDate(requestedText, today);
    if (requestedDate && data.date && requestedDate !== data.date) {
        return { reply: spanish ? `Quiero consultar el día correcto. ¿Te refieres al ${requestedDate}?` : `I want to check the right day. Did you mean ${requestedDate}?` };
    }
    if (!requestedDate && /\bnext\s+(?:available|opening|open|appointment)\b/i.test(requestedText) && data.date && data.date !== today) {
        return { reply: spanish ? '¿Puedo revisar desde hoy para encontrar la primera cita?' : 'May I check from today to find the next opening?' };
    }
    const weekdays = ['sunday','monday','tuesday','wednesday','thursday','friday','saturday'];
    const weekday = requestedText.match(/\b(sunday|monday|tuesday|wednesday|thursday|friday|saturday)\b/i);
    if (weekday && data.date && new Date(`${data.date}T12:00:00Z`).getUTCDay() !== weekdays.indexOf(weekday[1].toLowerCase())) {
        return { reply: `I want to check the right day. Which ${weekday[1]} did you mean?` };
    }
    if (!data.serviceChecked?.name || !data.date) {
        return { reply: spanish ? '¿Qué servicio y fecha quieres que consulte? Si no puedo verificarlo, el estudio puede ayudarte al (760) 290-5910.' : (data.error || 'Which service and date would you like me to check?') };
    }
    const service = data.serviceChecked.name;
    if (!widget?.available || !widget.slots.some(slot => slot.available)) {
        return { reply: spanish ? `No encontré horarios para ${service} el ${data.date}. ¿Te sirve otra fecha?` : (data.error || `There are no openings for ${service} on ${data.date}. Would another date work?`) };
    }
    const openWidget = { ...widget, slots: widget.slots.filter(slot => slot.available) };
    if (widget.date !== data.date) {
        if (data.available === true || data.nextAvailableDate?.date !== widget.date) {
            return { reply: spanish ? 'No pude verificar esa fecha. ¿Quieres consultar otro día?' : "I couldn't verify that date. Would you like to check another day?" };
        }
        return { reply: spanish ? `No hay horarios para ${service} el ${data.date}. La próxima fecha que encontré es ${widget.formattedDate}; los horarios están abajo.` : `${data.error ? 'That date cannot be checked.' : `There are no openings for ${service} on ${data.date}.`} The next available date I found is ${widget.formattedDate}; its times are below.`, widget: openWidget };
    }
    return { reply: spanish ? `Estos son los horarios disponibles para ${service} el ${widget.formattedDate}. ¿Cuál te sirve?` : `Here are the available times for ${service} on ${widget.formattedDate}. Which works for you?`, widget: openWidget };
}

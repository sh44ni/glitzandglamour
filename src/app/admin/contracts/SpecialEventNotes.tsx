'use client';

import { useCallback, useEffect, useState } from 'react';
import { MessageSquare, Send } from 'lucide-react';

type Comment = { id: string; text: string; authorName: string; authorEmail: string; createdAt: string };

export default function SpecialEventNotes({ clientId, inquiryId, existingNotes }: { clientId?: string; inquiryId?: string; existingNotes?: string | null }) {
    const [comments, setComments] = useState<Comment[]>([]);
    const [text, setText] = useState('');
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const targetId = clientId || inquiryId || '';
    const endpoint = clientId ? `/api/admin/contracts/clients/${encodeURIComponent(clientId)}/comments` : `/api/admin/inquiries/${encodeURIComponent(targetId)}/comments`;

    const load = useCallback(async (signal?: AbortSignal) => {
        const response = await fetch(endpoint, { signal, cache: 'no-store' });
        if (!response.ok) throw new Error('Could not load notes. Please try again.');
        const data = await response.json();
        setComments(data.comments);
    }, [endpoint]);

    useEffect(() => {
        const controller = new AbortController();
        load(controller.signal).catch(() => {
            if (!controller.signal.aborted) setError('Could not load notes. Please refresh and try again.');
        }).finally(() => {
            if (!controller.signal.aborted) setLoading(false);
        });
        return () => controller.abort();
    }, [load]);

    async function submit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const value = text.trim();
        if (!value || saving) return;
        setSaving(true);
        setError('');
        try {
            const response = await fetch(endpoint, {
                method: 'POST',
                headers: { 'content-type': 'application/json' },
                body: JSON.stringify({ text: value }),
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.error || 'Could not save the note.');
            setText('');
            setComments(current => [data.comment, ...current.filter(comment => comment.id !== data.comment.id)]);
            await load().catch(() => setError('Note saved. Refresh to see any other recent updates.'));
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Could not save the note.');
        } finally {
            setSaving(false);
        }
    }

    return (
        <section aria-label="Notes and comments" style={{ marginTop: 20, borderTop: '1px solid rgba(255,255,255,.08)', paddingTop: 18 }}>
            <h3 style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#fff', fontSize: 14, margin: '0 0 12px', fontFamily: 'Poppins, sans-serif' }}>
                <MessageSquare size={16} color="#FF6BA8" /> Notes &amp; Comments
            </h3>
            <form onSubmit={submit}>
                <label htmlFor={`event-note-${targetId}`} style={{ color: '#aaa', fontSize: 12 }}>Add an update</label>
                <textarea id={`event-note-${targetId}`} value={text} onChange={event => setText(event.target.value)} maxLength={10000} rows={3} placeholder="Add a conversation, decision, or update…" style={{ display: 'block', boxSizing: 'border-box', width: '100%', marginTop: 6, padding: 12, borderRadius: 12, border: '1px solid rgba(255,255,255,.12)', background: 'rgba(0,0,0,.25)', color: '#fff', font: '13px Poppins, sans-serif', resize: 'vertical' }} />
                <button type="submit" disabled={!text.trim() || saving} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, marginTop: 8, padding: '8px 14px', borderRadius: 10, border: '1px solid rgba(255,45,120,.4)', background: 'rgba(255,45,120,.16)', color: '#fff', cursor: 'pointer', font: '600 12px Poppins, sans-serif' }}>
                    <Send size={13} /> {saving ? 'Saving…' : 'Add note'}
                </button>
            </form>
            {error && <p role="alert" style={{ color: '#ff8c9d', fontSize: 12 }}>{error}</p>}
            {loading ? <p style={{ color: '#999', fontSize: 12 }}>Loading notes…</p> : comments.length === 0 && !existingNotes ? <p style={{ color: '#999', fontSize: 12 }}>No notes yet.</p> : null}
            <div aria-live="polite">
                {comments.map(comment => (
                    <article key={comment.id} style={{ marginTop: 12, padding: 14, borderRadius: 12, background: 'rgba(255,255,255,.035)', border: '1px solid rgba(255,255,255,.07)' }}>
                        <div style={{ color: '#FF8DB8', fontSize: 12, fontWeight: 600 }}>{comment.authorEmail?.toLowerCase() === 'spitz760@gmail.com' ? 'Lava' : comment.authorName}</div>
                        <time dateTime={comment.createdAt} style={{ display: 'block', color: '#aaa', fontSize: 11, marginTop: 3 }}>
                            {new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'America/Los_Angeles', timeZoneName: undefined }).format(new Date(comment.createdAt))} Pacific Time
                        </time>
                        <p style={{ color: '#ddd', fontSize: 13, lineHeight: 1.6, whiteSpace: 'pre-wrap', overflowWrap: 'anywhere', margin: '9px 0 0' }}>{comment.text}</p>
                    </article>
                ))}
                {existingNotes && <article style={{ marginTop: 12, padding: 14, borderRadius: 12, background: 'rgba(255,255,255,.035)', border: '1px solid rgba(255,255,255,.07)' }}>
                    <div style={{ color: '#aaa', fontSize: 12, fontWeight: 600 }}>Previous client notes</div>
                    <p style={{ color: '#ddd', fontSize: 13, lineHeight: 1.6, whiteSpace: 'pre-wrap', overflowWrap: 'anywhere', margin: '9px 0 0' }}>{existingNotes}</p>
                </article>}
            </div>
        </section>
    );
}

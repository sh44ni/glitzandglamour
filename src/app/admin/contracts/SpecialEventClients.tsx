'use client';

import { useCallback, useEffect, useState } from 'react';
import { Search, ExternalLink, ChevronDown, Users, Sparkles, FileText, Calendar, MapPin, DollarSign, Shield, Pen, Monitor } from 'lucide-react';
import styles from './contracts.module.css';
import SpecialEventNotes from './SpecialEventNotes';

type ServiceLine = { description: string; price: string; notes: string };

type ExecutionRecord = {
    eventType: string | null;
    eventDate: string | null;
    startTime: string | null;
    venue: string | null;
    headcount: string | null;
    services: ServiceLine[];
    retainer: string | null;
    balance: string | null;
    travelEnabled: boolean;
    travelFee: string | null;
    travelDest: string | null;
    ppActive: string | null;
    minors: string | null;
    guardian: string | null;
    allergySelect: string | null;
    allergyDetail: string | null;
    skinSelect: string | null;
    skinDetail: string | null;
    photoValue: string | null;
    photoRestrict: string | null;
    clientPrintedName: string | null;
    clientSignDate: string | null;
    signatureMethod: string | null;
    adminPrintedName: string | null;
    adminSignDate: string | null;
    retainerReceived: boolean;
    // Audit / execution metadata
    clientIp: string | null;
    clientUserAgent: string | null;
    clientSignedAt: string | null;
    adminSignedAt: string | null;
};

type ClientContract = {
    linkId: string;
    inviteId: string;
    label: string | null;
    contractNumber: string | null;
    contractType: string | null;
    lifecycleStatus: string | null;
    isVoided?: boolean;
    voidedAt?: string | null;
    pdfKey: string | null;
    clientSignedAt: string | null;
    adminSignedAt: string | null;
    sentAt: string | null;
    createdAt: string;
    execution: ExecutionRecord | null;
};

type SEClient = {
    id: string;
    name: string;
    email: string | null;
    phone: string | null;
    linkedUserId: string | null;
    notes: string | null;
    createdAt: string;
    contracts: ClientContract[];
};

/* ── Parse user agent to readable format ── */
function parseUserAgent(ua: string): string {
    const parts: string[] = [];
    // Browser
    if (ua.includes('Edg/')) parts.push('Edge');
    else if (ua.includes('Chrome/')) parts.push('Chrome');
    else if (ua.includes('Firefox/')) parts.push('Firefox');
    else if (ua.includes('Safari/') && !ua.includes('Chrome')) parts.push('Safari');
    else parts.push('Unknown Browser');
    // OS
    if (ua.includes('Windows')) parts.push('Windows');
    else if (ua.includes('Macintosh') || ua.includes('Mac OS')) parts.push('macOS');
    else if (ua.includes('iPhone')) parts.push('iPhone');
    else if (ua.includes('iPad')) parts.push('iPad');
    else if (ua.includes('Android')) parts.push('Android');
    else if (ua.includes('Linux')) parts.push('Linux');
    // Mobile
    if (ua.includes('Mobile')) parts.push('Mobile');
    return parts.join(' · ');
}

/* ── Tiny helper for detail rows ── */
function DetailRow({ label, value }: { label: string; value: string | null | undefined }) {
    if (!value) return null;
    return (
        <div style={{ display: 'flex', gap: 10, padding: '6px 0', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
            <span style={{ color: '#666', fontSize: '11px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.3px', minWidth: 90, flexShrink: 0, fontFamily: 'Poppins, sans-serif' }}>{label}</span>
            <span style={{ color: '#ccc', fontSize: '13px', fontFamily: 'Poppins, sans-serif', wordBreak: 'break-word' }}>{value}</span>
        </div>
    );
}

/* ── Execution Record Panel ── */
function ExecutionPanel({ cc }: { cc: ClientContract }) {
    const ex = cc.execution;
    if (!ex) return <p style={{ color: '#555', fontSize: '12px', padding: '12px 0', fontFamily: 'Poppins, sans-serif' }}>No execution data available.</p>;

    const sectionHead: React.CSSProperties = { fontFamily: 'Poppins, sans-serif', fontSize: '11px', fontWeight: 700, color: '#FF6BA8', textTransform: 'uppercase', letterSpacing: '0.6px', marginTop: 18, marginBottom: 8, display: 'flex', alignItems: 'center', gap: '5px' };
    const cardStyle: React.CSSProperties = { background: 'rgba(255,255,255,0.02)', backdropFilter: 'blur(6px)', WebkitBackdropFilter: 'blur(6px)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '12px', padding: '14px 16px', marginBottom: 10 };

    return (
        <div style={{ animation: 'fadeSlideIn 0.25s ease' }}>
            {/* Event Details */}
            <div style={sectionHead}><Calendar size={11} style={{ marginRight: 4, verticalAlign: -1 }} /> Event Details</div>
            <div style={cardStyle}>
                <DetailRow label="Event" value={ex.eventType} />
                <DetailRow label="Date" value={ex.eventDate} />
                <DetailRow label="Start" value={ex.startTime} />
                <DetailRow label="Venue" value={ex.venue} />
                <DetailRow label="Headcount" value={ex.headcount} />
                {ex.minors && ex.minors !== '0' && <DetailRow label="Minors" value={ex.minors} />}
                {ex.guardian && <DetailRow label="Guardian" value={ex.guardian} />}
            </div>

            {/* Services */}
            {ex.services.length > 0 && (
                <>
                    <div style={sectionHead}><FileText size={11} style={{ marginRight: 4, verticalAlign: -1 }} /> Services</div>
                    <div style={cardStyle}>
                        {ex.services.map((s, i) => (
                            <div key={i} style={{ display: 'flex', justifyContent: 'space-between', gap: 10, padding: '6px 0', borderBottom: i < ex.services.length - 1 ? '1px solid rgba(255,255,255,0.04)' : 'none' }}>
                                <span style={{ color: '#ccc', fontSize: '13px', fontFamily: 'Poppins, sans-serif', flex: 1 }}>{s.description}</span>
                                <span style={{ color: '#FF6BA8', fontSize: '13px', fontFamily: 'Poppins, sans-serif', fontWeight: 600, flexShrink: 0 }}>
                                    {s.price ? `$${parseFloat(s.price).toLocaleString('en-US', { minimumFractionDigits: 2 })}` : '—'}
                                </span>
                            </div>
                        ))}
                    </div>
                </>
            )}

            {/* Financial */}
            <div style={sectionHead}><DollarSign size={11} style={{ marginRight: 4, verticalAlign: -1 }} /> Financial</div>
            <div style={cardStyle}>
                <DetailRow label="Retainer" value={ex.retainer ? `$${ex.retainer}` : null} />
                <DetailRow label="Balance" value={ex.balance ? `$${ex.balance}` : null} />
                <DetailRow label="Payment" value={ex.ppActive === 'Yes' ? 'Payment plan active' : ex.ppActive === 'No' ? 'Full payment' : 'N/A'} />
                {ex.travelEnabled && (
                    <>
                        <DetailRow label="Travel To" value={ex.travelDest} />
                        <DetailRow label="Travel Fee" value={ex.travelFee ? `$${ex.travelFee}` : null} />
                    </>
                )}
            </div>

            {/* Client Disclosures */}
            {(ex.allergySelect || ex.photoValue) && (
                <>
                    <div style={sectionHead}><Shield size={11} style={{ marginRight: 4, verticalAlign: -1 }} /> Client Disclosures</div>
                    <div style={cardStyle}>
                        <DetailRow label="Allergies" value={ex.allergySelect === 'None' ? 'None' : ex.allergyDetail ? `${ex.allergySelect}: ${ex.allergyDetail}` : ex.allergySelect} />
                        <DetailRow label="Skin" value={ex.skinSelect === 'None' ? 'None' : ex.skinDetail ? `${ex.skinSelect}: ${ex.skinDetail}` : ex.skinSelect} />
                        <DetailRow label="Photo" value={ex.photoValue} />
                        {ex.photoRestrict && <DetailRow label="Restrictions" value={ex.photoRestrict} />}
                    </div>
                </>
            )}

            {/* Signatures */}
            <div style={sectionHead}><Pen size={11} style={{ marginRight: 4, verticalAlign: -1 }} /> Signatures</div>
            <div style={cardStyle}>
                <DetailRow label="Client" value={ex.clientPrintedName} />
                <DetailRow label="Client Date" value={ex.clientSignDate} />
                <DetailRow label="Method" value={ex.signatureMethod === 'type' ? 'Typed signature' : ex.signatureMethod === 'draw' ? 'Drawn signature' : null} />
                {ex.retainerReceived && (
                    <>
                        <div style={{ height: 1, background: 'rgba(255,255,255,0.06)', margin: '8px 0' }} />
                        <DetailRow label="Studio" value={ex.adminPrintedName} />
                        <DetailRow label="Studio Date" value={ex.adminSignDate} />
                        <DetailRow label="Retainer" value="✓ Received" />
                    </>
                )}
            </div>

            {/* Execution Metadata */}
            <div style={sectionHead}><Monitor size={11} style={{ marginRight: 4, verticalAlign: -1 }} /> Execution Metadata</div>
            <div style={cardStyle}>
                <DetailRow label="Client IP" value={ex.clientIp} />
                <DetailRow label="Device" value={ex.clientUserAgent ? parseUserAgent(ex.clientUserAgent) : null} />
                <DetailRow label="Raw UA" value={ex.clientUserAgent} />
                <div style={{ height: 1, background: 'rgba(255,255,255,0.06)', margin: '8px 0' }} />
                <DetailRow label="Created" value={new Date(cc.createdAt).toLocaleString()} />
                {cc.sentAt && <DetailRow label="Sent" value={new Date(cc.sentAt).toLocaleString()} />}
                {ex.clientSignedAt && <DetailRow label="Signed At" value={new Date(ex.clientSignedAt).toLocaleString()} />}
                {ex.adminSignedAt && <DetailRow label="Finalized" value={new Date(ex.adminSignedAt).toLocaleString()} />}
            </div>
        </div>
    );
}

export default function SpecialEventClients() {
    const [clients, setClients] = useState<SEClient[]>([]);
    const [loading, setLoading] = useState(true);
    const [query, setQuery] = useState('');
    const [expandedId, setExpandedId] = useState<string | null>(null);
    const [viewRecordId, setViewRecordId] = useState<string | null>(null); // inviteId of contract being viewed
    const [searchTimeout, setSearchTimeout] = useState<ReturnType<typeof setTimeout> | null>(null);
    const [addingClient, setAddingClient] = useState(false);
    const [newClient, setNewClient] = useState({ name: '', email: '', phone: '' });
    const [creating, setCreating] = useState(false);
    const [createError, setCreateError] = useState('');

    const fetchClients = useCallback(async (q: string) => {
        setLoading(true);
        try {
            const params = q ? `?q=${encodeURIComponent(q)}` : '';
            const res = await fetch(`/api/admin/contracts/clients${params}`);
            if (res.ok) {
                const d = await res.json();
                setClients(d.clients || []);
            }
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchClients('');
    }, [fetchClients]);

    function handleSearch(val: string) {
        setQuery(val);
        if (searchTimeout) clearTimeout(searchTimeout);
        setSearchTimeout(setTimeout(() => fetchClients(val), 350));
    }

    async function createClient(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (creating) return;
        setCreating(true);
        setCreateError('');
        try {
            const response = await fetch('/api/admin/contracts/clients', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(newClient) });
            const data = await response.json();
            if (!response.ok) throw new Error(data.error || 'Could not create the client.');
            setNewClient({ name: '', email: '', phone: '' });
            setAddingClient(false);
            setQuery('');
            await fetchClients('');
            setExpandedId(data.client.id);
        } catch (error) {
            setCreateError(error instanceof Error ? error.message : 'Could not create the client.');
        } finally {
            setCreating(false);
        }
    }

    return (
        <div>
            <button type="button" className={styles.clientPdfBtn} onClick={() => setAddingClient(!addingClient)} style={{ marginBottom: 14 }}>
                {addingClient ? 'Cancel' : '+ Add client'}
            </button>
            {addingClient && <form onSubmit={createClient} style={{ display: 'grid', gap: 10, padding: 16, marginBottom: 16, borderRadius: 14, background: 'rgba(255,255,255,.035)', border: '1px solid rgba(255,255,255,.08)' }}>
                <label style={{ color: '#ddd', fontSize: 12 }}>Client name
                    <input className={styles.clientSearch} value={newClient.name} onChange={e => setNewClient({ ...newClient, name: e.target.value })} required maxLength={160} />
                </label>
                <label style={{ color: '#ddd', fontSize: 12 }}>Email
                    <input type="email" className={styles.clientSearch} value={newClient.email} onChange={e => setNewClient({ ...newClient, email: e.target.value })} maxLength={254} />
                </label>
                <label style={{ color: '#ddd', fontSize: 12 }}>Phone
                    <input type="tel" className={styles.clientSearch} value={newClient.phone} onChange={e => setNewClient({ ...newClient, phone: e.target.value })} maxLength={50} />
                </label>
                <span style={{ color: '#aaa', fontSize: 11 }}>Add an email address or phone number so agreements can be linked to this client.</span>
                {createError && <span role="alert" style={{ color: '#ff8c9d', fontSize: 12 }}>{createError}</span>}
                <button type="submit" disabled={creating} className={styles.clientPdfBtn}>{creating ? 'Saving…' : 'Create client'}</button>
            </form>}
            {/* Search */}
            <div className={styles.clientSearchWrap}>
                <Search size={16} className={styles.clientSearchIcon} />
                <input
                    className={styles.clientSearch}
                    placeholder="Search by name, email, or phone…"
                    value={query}
                    onChange={(e) => handleSearch(e.target.value)}
                />
            </div>

            {/* List */}
            {loading ? (
                <p style={{ color: '#666', fontFamily: 'Poppins, sans-serif', fontSize: '14px' }}>Loading…</p>
            ) : clients.length === 0 ? (
                <div className={styles.clientEmpty}>
                    <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: 'rgba(255,107,168,0.06)', border: '1px solid rgba(255,107,168,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 14px' }}>
                        <Users size={22} style={{ opacity: 0.4, color: '#FF6BA8' }} />
                    </div>
                    <div>{query ? 'No clients match your search.' : 'No special event clients yet.'}</div>
                    <div style={{ fontSize: '12px', marginTop: 6, color: '#444' }}>
                        Add a client to start recording updates, or finalize a contract to create their profile.
                    </div>
                </div>
            ) : (
                clients.map((c) => {
                    const isOpen = expandedId === c.id;
                    return (
                        <div key={c.id} className={styles.clientCard}>
                            <div
                                className={styles.clientCardHead}
                                onClick={() => { setExpandedId(isOpen ? null : c.id); setViewRecordId(null); }}
                            >
                                <div style={{ minWidth: 0, flex: 1 }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                                        <span className={styles.clientName}>{c.name}</span>
                                        {c.linkedUserId && (
                                            <span className={styles.clientBadgeMember}>
                                                <Sparkles size={10} /> G&G Member
                                            </span>
                                        )}
                                        <span className={styles.clientBadgeContracts}>
                                            {c.contracts.length} contract{c.contracts.length !== 1 ? 's' : ''}
                                        </span>
                                    </div>
                                    <div className={styles.clientMeta}>
                                        {c.email && <span>{c.email}</span>}
                                        {c.phone && <span>{c.phone}</span>}
                                        <span>Since {new Date(c.createdAt).toLocaleDateString()}</span>
                                    </div>
                                </div>
                                <ChevronDown
                                    size={18}
                                    className={`${styles.clientChevron} ${isOpen ? styles.clientChevronOpen : ''}`}
                                />
                            </div>

                            {isOpen && (
                                <div className={styles.clientExpandedBody}>
                                    <SpecialEventNotes clientId={c.id} existingNotes={c.notes} />
                                    {c.contracts.length === 0 ? (
                                        <p style={{ color: '#555', fontSize: '13px', padding: '12px 0' }}>
                                            No contracts linked.
                                        </p>
                                    ) : (
                                        c.contracts.map((cc) => (
                                            <div key={cc.linkId}>
                                                <div className={styles.clientContractRow}>
                                                    <div className={styles.clientContractInfo}>
                                                        <div className={styles.clientContractLabel}>
                                                            {cc.contractNumber || cc.label || 'Contract'}
                                                            {cc.contractType && (
                                                                <span style={{ color: '#888', fontWeight: 400, marginLeft: 8 }}>
                                                                    ({cc.contractType})
                                                                </span>
                                                            )}
                                                            {cc.isVoided && (
                                                                <span style={{
                                                                    marginLeft: 8,
                                                                    fontSize: '10px',
                                                                    fontWeight: 700,
                                                                    color: '#ff6b6b',
                                                                    background: 'rgba(255, 60, 60, 0.12)',
                                                                    border: '1px solid rgba(255, 60, 60, 0.35)',
                                                                    borderRadius: '50px',
                                                                    padding: '1px 8px',
                                                                    letterSpacing: '0.4px',
                                                                }}>
                                                                    VOIDED
                                                                </span>
                                                            )}
                                                        </div>
                                                        <div className={styles.clientContractMeta}>
                                                            {cc.execution?.eventDate && <span>Event: {cc.execution.eventDate}</span>}
                                                            {cc.isVoided ? (
                                                                <>
                                                                    {cc.execution?.eventDate && <span> · </span>}
                                                                    <span style={{ color: '#ff6b6b' }}>
                                                                        Voided{cc.voidedAt ? `: ${new Date(cc.voidedAt).toLocaleDateString()}` : ''}
                                                                    </span>
                                                                </>
                                                            ) : (
                                                                <>
                                                                    {cc.execution?.eventDate && cc.adminSignedAt && <span> · </span>}
                                                                    {cc.adminSignedAt && (
                                                                        <span>
                                                                            Signed:{' '}
                                                                            {new Date(cc.adminSignedAt).toLocaleDateString()}
                                                                        </span>
                                                                    )}
                                                                </>
                                                            )}
                                                        </div>
                                                    </div>
                                                    <div className={styles.clientContractActions}>
                                                        {cc.execution && (
                                                            <button
                                                                type="button"
                                                                className={styles.clientPdfBtn}
                                                                onClick={() => setViewRecordId(viewRecordId === cc.inviteId ? null : cc.inviteId)}
                                                                style={viewRecordId === cc.inviteId ? { background: 'rgba(255,107,168,0.18)', borderColor: '#FF6BA8' } : {}}
                                                            >
                                                                <FileText size={12} /> {viewRecordId === cc.inviteId ? 'Hide' : 'Record'}
                                                            </button>
                                                        )}
                                                        {cc.pdfKey && (
                                                            <a
                                                                href={`/api/admin/contracts/${cc.inviteId}/pdf`}
                                                                target="_blank"
                                                                rel="noopener noreferrer"
                                                                className={styles.clientPdfBtn}
                                                            >
                                                                <ExternalLink size={12} /> PDF
                                                            </a>
                                                        )}
                                                    </div>
                                                </div>
                                                {/* Execution Record Panel */}
                                                {viewRecordId === cc.inviteId && <ExecutionPanel cc={cc} />}
                                            </div>
                                        ))
                                    )}
                                </div>
                            )}
                        </div>
                    );
                })
            )}
        </div>
    );
}

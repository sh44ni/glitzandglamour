'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { getMeasurementClient } from '@/lib/analytics/client';
import { acknowledgedLead, emitAcknowledgedLead } from '@/lib/analytics/acknowledgement';

const EVENT_TYPES = ['Wedding / Bridal','Quinceañera','Prom / Homecoming','Bridal Shower / Bachelorette','Baby Shower','Sweet 16 / Birthday','Corporate / Gala','Photo / Video Shoot','Other Special Event'];
const GUEST_COUNTS = ['Just me (1)','2–3 people','4–6 people','7–10 people','11–15 people','16+ people'];
const BUDGETS = ['Under $200','$200 – $500','$500 – $1,000','$1,000 – $2,500','$2,500+','Flexible / Unsure'];
const REFERRALS = ['Instagram','Facebook','Yelp','Google','Friend / Family Referral','Returning Client','Other'];
const ON_LOC = ['Yes — come to my venue','No — we come to studio','Not sure yet'];
const INSPO = ['Yes — I\'ll share photos','No — open to expertise','Somewhat'];
const SVC_OPTS = [
  { v:'Hair Styling', l:'Hair Styling (blowout, curls, waves)' },
  { v:'Updo', l:'Updo / Special Occasion Hair' },
  { v:'Makeup', l:'Makeup Application' },
  { v:'Lashes', l:'Lash Application' },
  { v:'Hair Color', l:'Hair Color' },
  { v:'Not sure yet', l:"Not sure yet — I'd love a recommendation" },
];
const TIME_SLOTS = ['6:00 AM','6:30 AM','7:00 AM','7:30 AM','8:00 AM','8:30 AM','9:00 AM','9:30 AM','10:00 AM','10:30 AM','11:00 AM','11:30 AM','12:00 PM','12:30 PM','1:00 PM','1:30 PM','2:00 PM','2:30 PM','3:00 PM','3:30 PM','4:00 PM','4:30 PM','5:00 PM','5:30 PM','6:00 PM'];
const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];

function fmtPhone(v: string) {
  const d = v.replace(/\D/g,'').slice(0,10);
  if (d.length>6) return `(${d.slice(0,3)}) ${d.slice(3,6)}-${d.slice(6)}`;
  if (d.length>3) return `(${d.slice(0,3)}) ${d.slice(3)}`;
  return d.length ? `(${d}` : '';
}

/* ─── Custom Dropdown ─── */
function CustomSelect({ label, placeholder, options, value, onChange, required }: {
  label: string; placeholder: string; options: string[]; value: string;
  onChange: (v: string) => void; required?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  return (
    <div ref={ref} className="inq-rel">
      <span className="inq-label">{label}{required && ' *'}</span>
      <button
        type="button"
        aria-label={`${label}: ${value || placeholder}`}
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className={`inq-input inq-select-btn${open ? ' is-open' : ''}${value ? ' has-val' : ''}`}
      >
        <span className={`inq-select-val${value ? ' has-val' : ''}`}>
          {value || placeholder}
        </span>
        <span className={`inq-caret${open ? ' is-open' : ''}`} aria-hidden="true">▾</span>
      </button>
      {open && (
        <div className="inq-dropdown">
          {options.map(opt => (
            <button
              key={opt}
              type="button"
              onClick={() => { onChange(opt); setOpen(false); }}
              className={`inq-opt${opt === value ? ' is-sel' : ''}`}
            >
              <span>{opt}</span>
              {opt === value && <span aria-hidden="true">✓</span>}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/* ─── Custom Date Picker ─── */
function CustomDatePicker({ label, value, onChange, required }: {
  label: string; value: string; onChange: (v: string) => void; required?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const today = new Date();
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [viewYear, setViewYear] = useState(today.getFullYear());

  useEffect(() => {
    const handler = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const firstDay = new Date(viewYear, viewMonth, 1).getDay();
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);
  const blanks = Array.from({ length: firstDay }, () => null);

  const selectDate = (day: number) => {
    const m = String(viewMonth + 1).padStart(2, '0');
    const d = String(day).padStart(2, '0');
    onChange(`${viewYear}-${m}-${d}`);
    setOpen(false);
  };

  const isPast = (day: number) => {
    const dt = new Date(viewYear, viewMonth, day);
    return dt < new Date(today.getFullYear(), today.getMonth(), today.getDate());
  };

  const displayValue = value ? (() => {
    const [y, m, d] = value.split('-').map(Number);
    return `${MONTHS[m - 1]} ${d}, ${y}`;
  })() : '';

  const prevMonth = () => {
    if (viewMonth === 0) { setViewMonth(11); setViewYear(viewYear - 1); }
    else setViewMonth(viewMonth - 1);
  };
  const nextMonth = () => {
    if (viewMonth === 11) { setViewMonth(0); setViewYear(viewYear + 1); }
    else setViewMonth(viewMonth + 1);
  };

  return (
    <div ref={ref} className="inq-rel">
      <span className="inq-label">{label}{required && ' *'}</span>
      <button
        type="button"
        aria-label={`${label}: ${displayValue || 'Select date'}`}
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className={`inq-input inq-select-btn${open ? ' is-open' : ''}${value ? ' has-val' : ''}`}
      >
        <span className={`inq-select-val${value ? ' has-val' : ''}`}>
          {displayValue || 'Select date'}
        </span>
        <span className={`inq-caret${open ? ' is-open' : ''}`} aria-hidden="true">▾</span>
      </button>
      {open && (
        <div className="inq-dropdown" style={{ padding:'16px', maxHeight:'none', overflow:'hidden' }}>
          <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:'14px' }}>
            <button type="button" aria-label="Previous month" onClick={prevMonth} style={{ background:'rgba(255,255,255,0.06)', border:'1px solid rgba(255,255,255,0.14)', borderRadius:'8px', color:'#ff7aae', width:'34px', height:'34px', display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer', fontSize:'16px' }}>‹</button>
            <span style={{ fontFamily:'Poppins, sans-serif', fontWeight:700, color:'#fff', fontSize:'14px' }}>{MONTHS[viewMonth]} {viewYear}</span>
            <button type="button" aria-label="Next month" onClick={nextMonth} style={{ background:'rgba(255,255,255,0.06)', border:'1px solid rgba(255,255,255,0.14)', borderRadius:'8px', color:'#ff7aae', width:'34px', height:'34px', display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer', fontSize:'16px' }}>›</button>
          </div>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(7, 1fr)', gap:'2px', marginBottom:'4px' }}>
            {['Su','Mo','Tu','We','Th','Fr','Sa'].map(d => (
              <div key={d} style={{ textAlign:'center', fontFamily:'Poppins, sans-serif', fontSize:'10px', fontWeight:700, color:'#cdb9c3', padding:'4px 0', textTransform:'uppercase', letterSpacing:'1px' }}>{d}</div>
            ))}
          </div>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(7, 1fr)', gap:'2px' }}>
            {blanks.map((_, i) => <div key={`b${i}`} />)}
            {days.map(day => {
              const selected = value === `${viewYear}-${String(viewMonth+1).padStart(2,'0')}-${String(day).padStart(2,'0')}`;
              const past = isPast(day);
              return (
                <button
                  key={day}
                  type="button"
                  disabled={past}
                  onClick={() => selectDate(day)}
                  style={{
                    border:'none', borderRadius:'10px',
                    background: selected ? 'linear-gradient(135deg, #FF2D78, #b01852)' : 'transparent',
                    color: past ? '#6e5c66' : selected ? '#fff' : '#e6d9e0',
                    fontFamily:'Poppins, sans-serif', fontSize:'13px', fontWeight: selected ? 700 : 500,
                    padding:'8px 0', cursor: past ? 'not-allowed' : 'pointer',
                    transition:'all 0.15s',
                    boxShadow: selected ? '0 4px 12px rgba(255,45,120,0.3)' : 'none',
                  }}
                >
                  {day}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

/* ─── Custom Toggle Checkbox ─── */
function GlamCheckbox({ checked, onChange, label }: { checked: boolean; onChange: () => void; label: string }) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      onClick={onChange}
      className={`inq-check-btn${checked ? ' is-checked' : ''}`}
    >
      <div className="inq-check-box" aria-hidden="true">
        {checked ? '✓' : ''}
      </div>
      <span>{label}</span>
    </button>
  );
}

export interface InquiryFormProps {
  isModal?: boolean;
  onClose?: () => void;
  defaultEventType?: string;
  defaultLocation?: string;
}

export default function InquiryForm({ isModal = false, onClose, defaultEventType = '', defaultLocation = '' }: InquiryFormProps) {
  const [submitted, setSubmitted] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [eventType, setEventType] = useState(defaultEventType);
  const [eventDate, setEventDate] = useState('');
  const [startTime, setStartTime] = useState('');
  const [guestCount, setGuestCount] = useState('');
  const [location, setLocation] = useState(defaultLocation);
  const [services, setServices] = useState<string[]>([]);
  const [onLocation, setOnLocation] = useState('');
  const [inspiration, setInspiration] = useState('');
  const [budget, setBudget] = useState('');
  const [referral, setReferral] = useState('');
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<string[]>([]);

  useEffect(() => {
    if (defaultEventType) setEventType(defaultEventType);
  }, [defaultEventType]);

  useEffect(() => {
    if (defaultLocation) setLocation(defaultLocation);
  }, [defaultLocation]);

  const toggleService = useCallback((v: string) => {
    setServices(prev => prev.includes(v) ? prev.filter(x => x !== v) : [...prev, v]);
  }, []);

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const errs: string[] = [];
    if (!firstName.trim()) errs.push('firstName');
    if (!lastName.trim()) errs.push('lastName');
    if (!phone.trim()) errs.push('phone');
    if (!email.trim()) errs.push('email');
    if (!eventType) errs.push('eventType');
    if (!eventDate) errs.push('eventDate');
    if (!guestCount) errs.push('guestCount');
    if (!location.trim()) errs.push('location');
    if (!services.length) errs.push('services');
    if (!onLocation) errs.push('onLocation');
    setErrors(errs);
    if (errs.length) {
      wrapRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }

    setSubmitting(true);
    setSubmitError('');
    try {
      const res = await fetch('/api/special-events-inquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          firstName, lastName, phone, email,
          eventType, eventDate, startTime, guestCount,
          location, services, onLocation, inspiration,
          budget, referral, notes,
          analyticsAttribution: getMeasurementClient().attribution(),
        }),
      });
      if (!res.ok) throw new Error('Server error');
      const acknowledgement: unknown = await res.json().catch(() => null);
      if (!acknowledgedLead('special_event_inquiry', acknowledgement)) throw new Error('Invalid inquiry acknowledgement');
      emitAcknowledgedLead(getMeasurementClient(), 'special_event_inquiry', acknowledgement);
      setSubmitted(true);
      wrapRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    } catch {
      setSubmitError('Something went wrong. Please try again or contact us directly.');
    } finally {
      setSubmitting(false);
    }
  }

  if (submitted) {
    return (
      <div ref={wrapRef} className="inq-wrap is-done">
        <div style={{ width:'64px', height:'64px', borderRadius:'20px', background:'rgba(255,45,120,0.16)', border:'1px solid rgba(255,130,180,0.4)', display:'flex', alignItems:'center', justifyContent:'center', margin:'0 auto 18px', color:'#ff7aae', fontSize:'24px' }} aria-hidden="true">
          ✦
        </div>
        <h3 style={{ fontWeight:700, fontSize:'22px', marginBottom:'12px' }}>
          <span className="text-gradient">You&apos;re on Our Radar!</span>
        </h3>
        <p style={{ color:'#e2d6dc', fontSize:'14px', lineHeight:1.7 }}>
          Your inquiry has been received. Expect a response within 48 hours.<br /><br />
          Follow us on Instagram <strong style={{ color:'#ff7aae' }}>@glitzandglamourstudio</strong> for inspo.
        </p>
        <div style={{ marginTop:'24px', display:'flex', gap:'12px', justifyContent:'center', flexWrap:'wrap' }}>
          {isModal && onClose && (
            <button
              type="button"
              onClick={onClose}
              className="btn-primary"
              style={{ padding:'11px 26px', fontSize:'14px', cursor:'pointer' }}
            >
              Done / Close
            </button>
          )}
          <Link href="/" onClick={() => { if (isModal && onClose) onClose(); }} className="btn-outline" style={{ display:'inline-flex' }}>
            Back to Home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div ref={wrapRef} className="inq-wrap">
      <form noValidate onSubmit={handleSubmit} className="inq-form">

        {errors.length > 0 && (
          <div className="inq-err">
            <p style={{ fontFamily:'Poppins, sans-serif', fontWeight:700, color:'#ff7aae', fontSize:'13px', marginBottom:'8px' }}>
              Please fill in the following required fields:
            </p>
            <ul style={{ margin:0, paddingLeft:'18px' }}>
              {errors.map(f => (
                <li key={f} style={{ fontFamily:'Poppins, sans-serif', color:'#ffd0e2', fontSize:'13px', marginBottom:'3px' }}>
                  {({'firstName':'First Name','lastName':'Last Name','phone':'Phone Number','email':'Email Address','eventType':'Event Type','eventDate':'Event Date','guestCount':'Guests Being Serviced','location':'Event Location','services':'Services Needed (select at least one)','onLocation':'On-Location preference'} as Record<string,string>)[f] || f}
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="inq-grid-2">
          <div>
            <label htmlFor="inq-first-name" className="inq-label">First Name *</label>
            <input id="inq-first-name" className={`inq-input${errors.includes('firstName') ? ' is-err' : ''}`} value={firstName} onChange={e => setFirstName(e.target.value)} placeholder="Your first name" />
          </div>
          <div>
            <label htmlFor="inq-last-name" className="inq-label">Last Name *</label>
            <input id="inq-last-name" className={`inq-input${errors.includes('lastName') ? ' is-err' : ''}`} value={lastName} onChange={e => setLastName(e.target.value)} placeholder="Your last name" />
          </div>
        </div>

        <div className="inq-grid-2">
          <div>
            <label htmlFor="inq-phone" className="inq-label">Phone *</label>
            <input id="inq-phone" className={`inq-input${errors.includes('phone') ? ' is-err' : ''}`} value={phone} onChange={e => setPhone(fmtPhone(e.target.value))} placeholder="(000) 000-0000" type="tel" maxLength={14} />
          </div>
          <div>
            <label htmlFor="inq-email" className="inq-label">Email *</label>
            <input id="inq-email" className={`inq-input${errors.includes('email') ? ' is-err' : ''}`} value={email} onChange={e => setEmail(e.target.value)} placeholder="you@email.com" type="email" />
          </div>
        </div>

        <div className="inq-grid-2">
          <CustomSelect label="Event Type" placeholder="Select event" options={EVENT_TYPES} value={eventType} onChange={setEventType} required />
          <CustomDatePicker label="Event Date" value={eventDate} onChange={setEventDate} required />
        </div>

        <div className="inq-grid-2">
          <CustomSelect label="Start Time" placeholder="Select time" options={TIME_SLOTS} value={startTime} onChange={setStartTime} />
          <CustomSelect label="Guests Being Serviced" placeholder="Select" options={GUEST_COUNTS} value={guestCount} onChange={setGuestCount} required />
        </div>

        <div>
          <label htmlFor="inq-location" className="inq-label">Event Location *</label>
          <input id="inq-location" className={`inq-input${errors.includes('location') ? ' is-err' : ''}`} value={location} onChange={e => setLocation(e.target.value)} placeholder="Venue name and city, or home address" />
        </div>

        <div>
          <span className="inq-label is-sp">Services Needed *</span>
          <div className="inq-grid-2 is-tight">
            {SVC_OPTS.map(s => (
              <GlamCheckbox
                key={s.v}
                checked={services.includes(s.v)}
                onChange={() => toggleService(s.v)}
                label={s.l}
              />
            ))}
          </div>
          {errors.includes('services') && <p style={{ color:'#ff7aae', fontSize:'12px', marginTop:'6px' }}>Please select at least one service</p>}
        </div>

        <div className="inq-grid-2">
          <CustomSelect label="On-Location?" placeholder="Select" options={ON_LOC} value={onLocation} onChange={setOnLocation} required />
          <CustomSelect label="Inspiration Look?" placeholder="Select" options={INSPO} value={inspiration} onChange={setInspiration} />
        </div>

        <div className="inq-grid-2">
          <CustomSelect label="Budget Range" placeholder="Select" options={BUDGETS} value={budget} onChange={setBudget} />
          <CustomSelect label="How'd You Find Us?" placeholder="Select" options={REFERRALS} value={referral} onChange={setReferral} />
        </div>

        <div>
          <label htmlFor="inq-notes" className="inq-label">Anything Else?</label>
          <textarea id="inq-notes" className="inq-input is-notes" value={notes} onChange={e => setNotes(e.target.value)} placeholder="Allergies, special requests, vibe..." rows={3} />
        </div>

        <button className="btn-primary inq-submit" type="submit" disabled={submitting} style={{ opacity: submitting ? 0.7 : 1 }}>
          <span aria-hidden="true">✦</span>
          <span>{submitting ? 'Sending Inquiry…' : 'Send My Inquiry'}</span>
        </button>
        {submitError && (
          <p style={{ color:'#ff7aae', fontSize:'13px', textAlign:'center', marginTop:'4px' }}>{submitError}</p>
        )}
        <p className="inq-disclaimer">
          By submitting, you agree that Glitz &amp; Glamour Studio may contact you regarding your event inquiry. This form does not confirm or hold your date.
        </p>
      </form>
    </div>
  );
}

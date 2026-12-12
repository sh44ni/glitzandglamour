'use client';
import {useEffect,useState} from 'react';
import {History,ChevronDown,ArrowRight} from 'lucide-react';
import {actorLabel,activityPhrase,changedFields,fieldLabel,readableValue} from '@/lib/crm/activityLabels';
import {AdminStatusBadge} from './AdminPageChrome';
import '@/styles/crm-activity.css';

export type HistoryEvent={id:string;occurredAt:string;actorType:string;actorName?:string|null;actorEmail?:string|null;action:string;entityType:string;before?:Record<string,unknown>|null;after?:Record<string,unknown>|null;devBadge?:boolean;requestId:string;summary?:string};
export function eventTime(value:string,zone='America/Los_Angeles'){return new Intl.DateTimeFormat('en-US',{dateStyle:'medium',timeStyle:'long',timeZone:zone}).format(new Date(value));}
export default function RecordHistory({entityType,entityId,initialOpen=false,timeZone='America/Los_Angeles'}:{entityType:string;entityId:string;initialOpen?:boolean;timeZone?:string}){
  const [open,setOpen]=useState(initialOpen),[events,setEvents]=useState<HistoryEvent[]>([]),[error,setError]=useState(''),[loading,setLoading]=useState(false),[cursor,setCursor]=useState<string|null>(null);
  useEffect(()=>{
    if(!open)return;
    let active=true;setLoading(true);setError('');
    fetch('/api/admin/history?'+new URLSearchParams({entityType,entityId})).then(async response=>{if(!response.ok)throw new Error('Unable to load history');return response.json();}).then(data=>{if(active){setEvents(data.events);setCursor(data.nextCursor);}}).catch(e=>{if(active)setError(e.message);}).finally(()=>{if(active)setLoading(false);});
    return()=>{active=false;};
  },[open,entityType,entityId]);
  async function more(){setLoading(true);try{const response=await fetch('/api/admin/history?'+new URLSearchParams({entityType,entityId,cursor:cursor!}));if(!response.ok)throw new Error('Unable to load more history');const data=await response.json();setEvents(previous=>[...previous,...data.events]);setCursor(data.nextCursor);}catch(e){setError(e instanceof Error?e.message:'Unable to load history');}finally{setLoading(false);}}
  return <section className="crm-history-section">
    <button type="button" className="crm-history-toggle" onClick={()=>setOpen(!open)} aria-expanded={open}><History size={14}/>Record history<ChevronDown size={13} style={{transform:open?'rotate(180deg)':undefined}}/></button>
    {open&&<div className="crm-history-content">
      {error&&<p role="alert" className="crm-history-message">{error}</p>}
      {!loading&&!events.length&&!error&&<p className="crm-history-message">No changes have been recorded yet. Older changes made through the shared account may not identify a team member.</p>}
      {events.map(event=><article key={event.id} className="crm-history-event">
        <strong>{actorLabel(event)} {activityPhrase(event)}.</strong>{event.devBadge&&<> <AdminStatusBadge tone="cyan">DEV</AdminStatusBadge></>}
        <time dateTime={event.occurredAt} title={event.occurredAt}>{eventTime(event.occurredAt,timeZone)}</time>
        {changedFields(event.before,event.after).map(key=><div key={key} className="crm-history-change"><span>{fieldLabel(key)}:</span><del>{readableValue(event.before?.[key])}</del><ArrowRight size={12} style={{alignSelf:'center',color:'#666'}}/><ins>{readableValue(event.after?.[key])}</ins></div>)}
        <details className="admin-tools-details"><summary>Technical details</summary><dl><dt>Event</dt><dd><code>{event.action}</code></dd><dt>Reference</dt><dd><code>{event.requestId}</code></dd></dl></details>
      </article>)}
      {loading&&<p className="crm-history-message" role="status">Loading history…</p>}
      {cursor&&<button type="button" className="admin-tools-button" disabled={loading} onClick={()=>void more()}>Load more history</button>}
    </div>}
  </section>;
}

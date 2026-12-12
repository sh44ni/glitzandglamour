'use client';
import {useEffect,useState,useCallback,useRef} from 'react';
import {Activity,Download,RefreshCw,Search,SlidersHorizontal,ChevronRight,AlertCircle,ArrowRight} from 'lucide-react';
import RecordHistory,{eventTime} from '@/components/admin/RecordHistory';
import AdminModal,{AdminModalHeader,AdminModalBody} from '@/app/admin/AdminModal';
import {AdminPageHeader,AdminStatusBadge} from '@/components/admin/AdminPageChrome';
import {activityAreas,actorLabel,activityPhrase,activityStatus,changedFields,fieldLabel,readableValue,recordLabel} from '@/lib/crm/activityLabels';
import '@/styles/crm-activity.css';

type Event={id:string;kind:string;occurredAt:string;actorEmail?:string|null;actorName?:string|null;actorType:string;action:string;summary:string;outcome:string;severity:string;entityType?:string|null;entityId?:string|null;requestId:string;devBadge:boolean;before?:Record<string,unknown>|null;after?:Record<string,unknown>|null;metadata?:Record<string,unknown>|null};
const sources=[['STAFF','Studio team'],['CUSTOMER','Clients'],['GUEST','Website visitors'],['KITTY','Kitty'],['SYSTEM_JOB','Automatic tasks'],['EXTERNAL_PROVIDER','External services']];

export default function ActivityPage(){
  const sequence=useRef(0),searchTimer=useRef<ReturnType<typeof setTimeout>|null>(null);
  const [events,setEvents]=useState<Event[]>([]),[accounts,setAccounts]=useState<{email:string;name:string}[]>([]);
  const [actor,setActor]=useState(''),[search,setSearch]=useState(''),[queryText,setQueryText]=useState(''),[area,setArea]=useState('');
  const [outcome,setOutcome]=useState(''),[from,setFrom]=useState(''),[to,setTo]=useState(''),[zone,setZone]=useState('America/Los_Angeles'),[severity,setSeverity]=useState(''),[source,setSource]=useState('');
  const [cursor,setCursor]=useState<string|null>(null),[loading,setLoading]=useState(true),[error,setError]=useState(''),[moreFilters,setMoreFilters]=useState(false),[record,setRecord]=useState<{type:string;id:string}|null>(null);
  const query=useCallback(()=>{
    const q=new URLSearchParams({zone});
    for(const [key,value] of Object.entries({actor,q:queryText,area,outcome,from,to,severity,actorType:source}))if(value)q.set(key,value);
    return q;
  },[actor,queryText,area,outcome,from,to,severity,source,zone]);
  const load=useCallback(async(append=false,next?:string|null)=>{
    const request=++sequence.current;setLoading(true);setError('');
    try{const q=query();if(next)q.set('cursor',next);const response=await fetch('/api/admin/activity?'+q);if(!response.ok)throw new Error('Unable to load activity. Please try again.');const data=await response.json();if(request!==sequence.current)return;setEvents(previous=>append?[...previous,...data.events]:data.events);setAccounts(data.accounts);setCursor(data.nextCursor);}
    catch(e){if(request===sequence.current)setError(e instanceof Error?e.message:'Unable to load activity');}
    finally{if(request===sequence.current)setLoading(false);}
  },[query]);
  useEffect(()=>{void load();},[load]);
  useEffect(()=>()=>{if(searchTimer.current)clearTimeout(searchTimer.current);},[]);
  useEffect(()=>{if(!record)return;const escape=(event:KeyboardEvent)=>{if(event.key==='Escape')setRecord(null);};window.addEventListener('keydown',escape);return()=>window.removeEventListener('keydown',escape);},[record]);
  function changeSearch(value:string){setSearch(value);if(searchTimer.current)clearTimeout(searchTimer.current);searchTimer.current=setTimeout(()=>setQueryText(value),250);}
  function clear(){if(searchTimer.current)clearTimeout(searchTimer.current);setSearch('');setQueryText('');setActor('');setArea('');setOutcome('');setFrom('');setTo('');setSeverity('');setSource('');}
  const filtered=!!(actor||search||area||outcome||from||to||severity||source);
  return <div className="admin-tools-page">
    <AdminPageHeader title="Activity" description="See who changed what, and when." icon={Activity} actions={<>
      <button className="admin-tools-button" onClick={()=>void load()} disabled={loading} aria-label="Refresh activity"><RefreshCw size={13} className={loading?'admin-tools-spin':''}/>Refresh</button>
      <a className="admin-tools-button" href={'/api/admin/activity/export?'+query()} title="Export up to 1,000 matching entries"><Download size={13}/>Export CSV</a>
    </>}/>
    <section className="admin-tools-panel crm-activity-filters" aria-label="Activity filters">
      <div className="crm-activity-filter-main">
        <label className="admin-tools-field">Team member<select value={actor} onChange={e=>setActor(e.target.value)}><option value="">Everyone</option>{accounts.map(a=><option key={a.email} value={a.email}>{a.name}</option>)}</select></label>
        <label className="admin-tools-field">Area<select value={area} onChange={e=>setArea(e.target.value)}><option value="">All areas</option>{activityAreas.map(a=><option key={a.key} value={a.key}>{a.label}</option>)}</select></label>
        <label className="admin-tools-field">Search activity<div className="crm-activity-search"><Search size={13}/><input value={search} onChange={e=>changeSearch(e.target.value)} placeholder="Try ‘signed in’ or ‘appointment’…"/></div></label>
        <button className="admin-tools-button" onClick={()=>setMoreFilters(!moreFilters)} aria-expanded={moreFilters}><SlidersHorizontal size={13}/>{moreFilters?'Fewer filters':'More filters'}</button>
      </div>
      {moreFilters&&<div className="crm-activity-filter-extra">
        <label className="admin-tools-field">Result<select value={outcome} onChange={e=>setOutcome(e.target.value)}><option value="">All results</option><option value="SUCCESS">Completed</option><option value="FAILURE">Needs attention</option></select></label>
        <label className="admin-tools-field">Importance<select value={severity} onChange={e=>setSeverity(e.target.value)}><option value="">All activity</option><option value="INFO">Routine updates</option><option value="WARNING">Warnings</option><option value="ERROR">Issues</option></select></label>
        <label className="admin-tools-field">Performed by<select value={source} onChange={e=>setSource(e.target.value)}><option value="">Anyone</option>{sources.map(([value,label])=><option key={value} value={value}>{label}</option>)}</select></label>
        <label className="admin-tools-field">From date<input type="date" value={from} onChange={e=>setFrom(e.target.value)}/></label>
        <label className="admin-tools-field">Through date<input type="date" value={to} onChange={e=>setTo(e.target.value)}/></label>
      </div>}
    </section>
    <div className="crm-activity-meta"><span role="status">{loading?'Loading activity…':`${events.length} ${events.length===1?'entry':'entries'} shown`}{filtered&&<> · <button className="admin-tools-link" onClick={clear}>Clear filters</button></>}</span><label className="admin-tools-field">Time zone<select value={zone} onChange={e=>setZone(e.target.value)}><option value="America/Los_Angeles">Studio · Los Angeles</option><option value="Asia/Karachi">Karachi</option><option value="UTC">UTC</option></select></label></div>
    {error&&<div role="alert" className="admin-tools-notice error">{error}</div>}
    <div className="crm-activity-list" aria-label="Recent activity">
      {!loading&&!events.length&&!error&&<div className="admin-tools-empty"><Activity size={32}/><h2>No activity found</h2><p>{filtered?'Try another team member, date or search.':'New changes and sign-ins will appear here.'}</p></div>}
      {events.map(event=>{
        const status=activityStatus(event),fields=changedFields(event.before,event.after),highlight=fields.includes('status')?'status':fields.includes('preferredDate')?'preferredDate':fields[0];
        return <article key={event.kind+event.id} className="crm-activity-row">
          <div className={'crm-activity-mark '+(status.tone==='pink'||status.tone==='amber'?'issue':'')}>{status.tone==='pink'||status.tone==='amber'?<AlertCircle size={15}/>:<Activity size={15}/>}</div>
          <div className="crm-activity-event">
            <div className="crm-activity-top"><strong>{actorLabel(event)} {activityPhrase(event)}.</strong><time dateTime={event.occurredAt} title={event.occurredAt}>{eventTime(event.occurredAt,zone)}</time></div>
            <div className="crm-activity-context"><AdminStatusBadge tone={status.tone}>{status.label}</AdminStatusBadge>{event.devBadge&&<AdminStatusBadge tone="cyan">DEV</AdminStatusBadge>}{event.entityType&&event.entityId&&<button className="admin-tools-link crm-record-link" onClick={()=>setRecord({type:event.entityType!,id:event.entityId!})}>View {recordLabel(event.entityType)} history<ChevronRight size={11}/></button>}</div>
            {highlight&&<p className="crm-activity-changes"><span>{fieldLabel(highlight)}: </span>{readableValue(event.before?.[highlight])} <ArrowRight size={11} style={{display:'inline',verticalAlign:'middle',margin:'0 4px',color:'#666'}}/> <b>{readableValue(event.after?.[highlight])}</b>{fields.length>1&&<span> · {fields.length-1} more {fields.length===2?'change':'changes'}</span>}</p>}
            <details className="admin-tools-details"><summary>Technical details</summary><dl><dt>Event</dt><dd><code>{event.action}</code></dd><dt>Reference</dt><dd><code>{event.requestId}</code></dd>{event.entityId&&<><dt>Record</dt><dd><code>{event.entityId}</code></dd></>}{event.actorEmail&&<><dt>Account</dt><dd>{event.actorEmail}</dd></>}<dt>UTC time</dt><dd>{event.occurredAt}</dd></dl></details>
          </div>
        </article>;
      })}
    </div>
    {cursor&&<button className="admin-tools-button crm-activity-more" disabled={loading} onClick={()=>void load(true,cursor)}>Load more activity</button>}
    {record&&<AdminModal onClose={()=>setRecord(null)} maxWidth={620}><section role="dialog" aria-modal="true" aria-label="Record history"><AdminModalHeader title={recordLabel(record.type).replace(/^\w/,c=>c.toUpperCase())+' history'} subtitle="A timeline of changes and the people behind them." onClose={()=>setRecord(null)}/><AdminModalBody><RecordHistory key={record.type+record.id} entityType={record.type} entityId={record.id} timeZone={zone} initialOpen/></AdminModalBody></section></AdminModal>}
  </div>;
}

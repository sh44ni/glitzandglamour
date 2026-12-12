'use client';
import {useCallback,useEffect,useState} from 'react';
import {ShieldCheck,Monitor,KeyRound,Users,UserCheck,RefreshCw,LockKeyhole} from 'lucide-react';
import {useCrmSession} from '@/components/admin/CrmSessionProvider';
import RecordHistory,{eventTime} from '@/components/admin/RecordHistory';
import {AdminPageHeader,AdminStatCard,AdminStatusBadge} from '@/components/admin/AdminPageChrome';
import {browserDeviceLabel} from '@/lib/crm/activityLabels';
type Account={id:string;email:string;name:string;status:string;devBadge:boolean};
type Session={id:string;device:string|null;lastSeenAt:string;expiresAt:string;current?:boolean};

export default function SecurityPage(){
  const {user}=useCrmSession(),[accounts,setAccounts]=useState<Account[]>([]),[sessions,setSessions]=useState<Session[]>([]),[password,setPassword]=useState(''),[error,setError]=useState(''),[notice,setNotice]=useState(''),[busy,setBusy]=useState(false),[loading,setLoading]=useState(true);
  const load=useCallback(async()=>{
    setLoading(true);setError('');
    try{const [a,s]=await Promise.all([fetch('/api/admin/security/accounts'),fetch('/api/admin/auth/sessions')]);if(!a.ok||!s.ok)throw new Error('Unable to load account security. Please try again.');setAccounts((await a.json()).accounts);setSessions((await s.json()).sessions);}
    catch(e){setError(e instanceof Error?e.message:'Unable to load account security');}finally{setLoading(false);}
  },[]);
  useEffect(()=>{void load();},[load]);
  async function action(path:string,method:string,body:unknown){
    setBusy(true);setError('');setNotice('');
    try{const response=await fetch(path,{method,headers:{'content-type':'application/json'},body:JSON.stringify(body)}),data=await response.json();if(!response.ok)throw new Error(data.error||'Unable to update access');setPassword('');if(path.includes('revoke'))window.location.assign('/admin/login');else{setNotice('Access updated. That account’s existing sign-ins have been signed out.');await load();}}
    catch(e){setError(e instanceof Error?e.message:'Unable to update access');}finally{setBusy(false);}
  }
  return <div className="admin-tools-page">
    <AdminPageHeader title="Account Security" description="Manage your team’s access and the devices signed in to your account." icon={ShieldCheck} actions={<button className="admin-tools-button" onClick={()=>void load()} disabled={loading||busy}><RefreshCw size={13} className={loading?'admin-tools-spin':''}/>Refresh</button>}/>
    {error&&<div role="alert" className="admin-tools-notice error">{error}</div>}{notice&&<div role="status" className="admin-tools-notice">{notice}</div>}
    <div className="admin-tools-stats"><AdminStatCard label="Team accounts" value={loading?'—':accounts.length} icon={Users}/><AdminStatCard label="Access enabled" value={loading?'—':accounts.filter(a=>a.status==='ACTIVE').length} icon={UserCheck} color="#00D478"/><AdminStatCard label="Your signed-in devices" value={loading?'—':sessions.length} icon={Monitor} color="#7928CA"/></div>
    <section className="admin-tools-panel admin-security-confirm"><div><h2 className="admin-tools-section-title"><LockKeyhole size={15} color="#FF2D78"/>Confirm security changes</h2><p className="admin-tools-description">Enter your current password to change team access or sign out your devices.</p></div><label className="admin-tools-field">Your password<input type="password" autoComplete="current-password" placeholder="Enter your current password" value={password} onChange={e=>setPassword(e.target.value)}/></label></section>
    <div className="admin-security-heading"><h2 className="admin-tools-section-title">Studio team</h2><p className="admin-tools-description">All four approved accounts have full CRM access. DEV identifies the developer account.</p></div>
    {loading&&!accounts.length&&<div className="admin-tools-panel admin-tools-description" role="status">Loading your team…</div>}
    {accounts.map(account=>{
      const pending=account.status==='PENDING_SETUP',active=account.status==='ACTIVE';
      const initials=account.name.split(/\s+/).filter(Boolean).slice(0,2).map(part=>part[0]).join('');
      return <section key={account.id} className="admin-tools-panel"><div className="admin-security-account"><div className="admin-security-person"><div className="admin-security-avatar" aria-hidden="true">{initials}</div><div><div className="admin-security-name">{account.name}{user?.id===account.id&&<AdminStatusBadge>You</AdminStatusBadge>}{account.devBadge&&<AdminStatusBadge tone="cyan">DEV</AdminStatusBadge>}</div><p className="admin-security-email">{account.email}</p><div className="admin-security-access"><AdminStatusBadge tone={pending?'amber':active?'green':'muted'}>{pending?'Needs setup':active?'Access enabled':'Access paused'}</AdminStatusBadge><span>Full access</span></div></div></div><button className={'admin-tools-button '+(active?'danger':'')} disabled={busy||!password||pending} title={!password?'Enter your password above to change access':undefined} onClick={()=>void action('/api/admin/security/accounts','PATCH',{id:account.id,status:active?'DISABLED':'ACTIVE',password})}>{pending?'Awaiting setup':active?'Pause access':'Restore access'}</button></div><RecordHistory entityType="AdminUser" entityId={account.id}/></section>;
    })}
    <section className="admin-tools-panel" style={{marginTop:26}}><h2 className="admin-tools-section-title"><Monitor size={16} color="#FF2D78"/>Your signed-in devices</h2><p className="admin-tools-description" style={{marginBottom:16}}>Only devices signed in to your account are shown. Times use the studio’s Los Angeles time zone.</p>
      {!loading&&!sessions.length&&<p className="admin-tools-description">No active devices were found. Refresh to check again.</p>}
      {sessions.map(session=><div key={session.id} className="admin-security-device"><Monitor size={17}/><div className="admin-security-device-body"><div className="admin-security-name"><strong>{browserDeviceLabel(session.device)}</strong>{session.current&&<AdminStatusBadge tone="green">This browser</AdminStatusBadge>}</div><p>Last active {eventTime(session.lastSeenAt)}<br/>Sign-in expires {eventTime(session.expiresAt)}</p><details className="admin-tools-details"><summary>Device details</summary><dl><dt>Browser details</dt><dd>{session.device||'Not available'}</dd></dl></details></div></div>)}
      <div className="admin-security-revoke"><p className="admin-tools-description">Sign out everywhere if you no longer recognise a device.<br/>You’ll need to sign in again on this browser too.</p><button className="admin-tools-button danger" disabled={!password||busy} onClick={()=>void action('/api/admin/auth/sessions/revoke','POST',{password})}><KeyRound size={13}/>Sign out all my devices</button></div>
    </section>
  </div>;
}

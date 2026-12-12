'use client';
import {useState,useEffect} from 'react';
import Link from 'next/link';
import {ShieldCheck,Mail,KeyRound,ArrowRight,CheckCircle2,Eye,EyeOff} from 'lucide-react';
import '@/styles/crm-auth.css';
export default function CrmAuthScreen({mode,localPreview=false}:{mode:'login'|'setup'|'reset';localPreview?:boolean}){
  const [ready,setReady]=useState(false);useEffect(()=>setReady(true),[]);
  const [step,setStep]=useState<'email'|'code'|'password'|'done'>('email'),[email,setEmail]=useState(''),[name,setName]=useState(''),[password,setPassword]=useState(''),[confirm,setConfirm]=useState(''),[code,setCode]=useState(''),[challenge,setChallenge]=useState(''),[grant,setGrant]=useState(''),[error,setError]=useState(''),[busy,setBusy]=useState(false),[remember,setRemember]=useState(false),[show,setShow]=useState(false),[cooldown,setCooldown]=useState(0);
  const flow=mode==='setup'?'setup':'password';
  async function call(action:string,body:unknown){const response=await fetch('/api/admin/auth/'+action,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)});const data=await response.json();if(!response.ok)throw new Error(data.error||'Please try again.');return data;}
  async function requestCode(){const data=await call(flow+'/request',{email});setChallenge(data.challengeId);setStep('code');setCode('');setCooldown(Date.now()+60_000);}
  async function submit(event:React.FormEvent){event.preventDefault();if(busy)return;setBusy(true);setError('');try{
    if(mode==='login'){await call('login',{email,password,rememberDevice:remember});window.location.assign('/admin');}
    else if(step==='email')await requestCode();
    else if(step==='code'){const data=await call(flow+'/verify',{challengeId:challenge,code});setGrant(data.grant);setCode('');setStep('password');}
    else if(step==='password'){await call(flow+'/complete',{challengeId:challenge,grant,password,confirmPassword:confirm,name});setPassword('');setConfirm('');setGrant('');setStep('done');}
  }catch(cause){setError(cause instanceof Error?cause.message:'Unable to connect. Please try again.');}finally{setBusy(false);}}
  const title=step==='done'?'You’re ready to sign in':mode==='login'?'Welcome back':step==='code'?'Check your email':step==='password'?'Choose your password':mode==='setup'?'Set up your CRM access':'Forgot your password?';
  return <main className="crm-auth-shell" data-crm-ready={ready}><div className="crm-auth-glow"/><section className="crm-auth-card">
    <div className="crm-auth-brand"><img src="/logo.svg" alt="Glitz & Glamour Studio"/><span>STUDIO CRM</span></div>
    <div className="crm-auth-icon">{step==='done'?<CheckCircle2/>:step==='code'?<Mail/>:step==='password'?<KeyRound/>:<ShieldCheck/>}</div>
    <h1>{title}</h1><p className="crm-auth-intro">{step==='done'?'Your password is saved. Sign in with your email to continue.':mode==='login'?'Your studio, clients and appointments in one place.':step==='code'?<>Enter the eight-digit code sent to <strong>{email}</strong>. Codes expire after ten minutes.</>:step==='password'?'Use a unique passphrase of at least 15 characters.':mode==='setup'?'Verify your authorized studio email, then create your own password.':'We’ll verify your email before you choose a new password.'}</p>
    {mode!=='login'&&step!=='done'&&<ol className="crm-auth-steps" aria-label="Account verification progress">{['Email','Verify','Password'].map((label,i)=><li key={label} className={(['email','code','password'].indexOf(step)>=i)?'active':''}><span>{i+1}</span>{label}</li>)}</ol>}
    {localPreview&&<p style={{padding:12,border:'1px solid #d29a5440',borderRadius:8,color:'#e8c08b',fontSize:11,lineHeight:1.7}}>LOCAL PREVIEW · TEST DATA<br/>Verification emails appear in the <a href="http://localhost:3412" target="_blank" rel="noreferrer" style={{textDecoration:'underline'}}>local test mailbox</a>. Refresh it after requesting your code.</p>}
    {error&&<div role="alert" className="crm-auth-error">{error}</div>}
    {step==='done'?<Link href="/admin/login" className="crm-auth-primary">Continue to sign in <ArrowRight size={17}/></Link>:<form onSubmit={submit} method="post" action="/api/admin/auth/login">
      {(mode==='login'||step==='email')&&<label>Email address<input type="email" name="email" autoComplete="username" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com"/></label>}
      {step==='code'&&<label>Verification code<input className="crm-auth-code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{8}" maxLength={8} required value={code} onChange={e=>setCode(e.target.value.replace(/\D/g,''))} placeholder="00000000"/></label>}
      {step==='password'&&mode==='setup'&&<label>Your display name<input autoComplete="name" maxLength={80} value={name} onChange={e=>setName(e.target.value)} placeholder="Name shown to your team"/></label>}
      {(mode==='login'||step==='password')&&<label>{step==='password'?'New password':'Password'}<div className="crm-auth-password"><input type={show?'text':'password'} name="password" autoComplete={mode==='login'?'current-password':'new-password'} minLength={mode==='login'?1:15} maxLength={128} required value={password} onChange={e=>setPassword(e.target.value)}/><button type="button" onClick={()=>setShow(!show)} aria-label={show?'Hide password':'Show password'}>{show?<EyeOff size={18}/>:<Eye size={18}/>}</button></div></label>}
      {step==='password'&&<label>Confirm password<input type={show?'text':'password'} autoComplete="new-password" minLength={15} maxLength={128} required value={confirm} onChange={e=>setConfirm(e.target.value)}/></label>}
      {mode==='login'&&<div className="crm-auth-options"><label><input type="checkbox" checked={remember} onChange={e=>setRemember(e.target.checked)}/>Remember this device</label><Link href="/admin/forgot-password">Forgot password?</Link></div>}
      <button className="crm-auth-primary" disabled={busy||!ready} type="submit">{busy?'Please wait…':mode==='login'?'Sign in':step==='email'?'Send verification code':step==='code'?'Verify email':'Save password'}{!busy&&<ArrowRight size={17}/>}</button>
    </form>}
    {step==='code'&&<div className="crm-auth-secondary"><button type="button" disabled={busy} onClick={async()=>{if(Date.now()<cooldown){setError('Please wait one minute before requesting another code.');return;}setBusy(true);setError('');try{await requestCode();}catch(e){setError(e instanceof Error?e.message:'Please try again.');}finally{setBusy(false);}}}>Send another code</button><button type="button" onClick={()=>{setStep('email');setError('');}}>Change email</button></div>}
    <p className="crm-auth-footer">{mode==='login'?<>First time here? <Link href="/admin/setup">Set up your account</Link></>:<Link href="/admin/login">Back to sign in</Link>}</p><div className="crm-auth-security"><ShieldCheck size={14}/>Private access for your authorized studio team</div>
    </section><p className="crm-auth-credit">Glitz &amp; Glamour Studio · Powered by PROJEKTS</p></main>;
}

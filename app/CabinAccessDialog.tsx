'use client';
import {useEffect,useRef,useState} from 'react';
import {X,Phone,ShieldCheck,Loader2} from 'lucide-react';
export type CabinAccess={enabled:boolean;verified:boolean;name?:string;expiresAt?:number};

export default function CabinAccessDialog({look,onClose,onVerified}:{look:string;onClose:()=>void;onVerified:(access:CabinAccess)=>void}){
 const dialog=useRef<HTMLDialogElement>(null),[enabled,setEnabled]=useState<boolean|null>(null),[name,setName]=useState(''),[phone,setPhone]=useState(''),[consent,setConsent]=useState(false),[code,setCode]=useState(''),[saved,setSaved]=useState(false),[sent,setSent]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState(''),[retryAt,setRetryAt]=useState(0),[now,setNow]=useState(Date.now());
 useEffect(()=>{
  dialog.current?.showModal();
  const oldOverflow=document.body.style.overflow;document.body.style.overflow='hidden';
  const viewport=window.visualViewport,resize=()=>{if(!viewport)return;dialog.current?.style.setProperty('--access-viewport-height',viewport.height+'px');dialog.current?.style.setProperty('--access-viewport-top',viewport.offsetTop+'px')};
  resize();viewport?.addEventListener('resize',resize);viewport?.addEventListener('scroll',resize);
  const controller=new AbortController();void fetch('/api/cabin-access',{cache:'no-store',signal:controller.signal}).then(async response=>{if(!response.ok)throw Error();const result=await response.json() as CabinAccess;if(result.verified)onVerified(result);else setEnabled(result.enabled)}).catch(()=>{if(!controller.signal.aborted){setEnabled(false);setError('Phone verification is temporarily unavailable. Please contact Vertra.')}});
  return()=>{controller.abort();document.body.style.overflow=oldOverflow;viewport?.removeEventListener('resize',resize);viewport?.removeEventListener('scroll',resize)};
 },[]);
 useEffect(()=>{if(!retryAt)return;const timer=setInterval(()=>setNow(Date.now()),1000);return()=>clearInterval(timer)},[retryAt]);
 const remaining=Math.max(0,Math.ceil((retryAt-now)/1000));
 async function requestCode(){setBusy(true);setError('');try{const response=await fetch('/api/cabin-access/send',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:name.trim(),phone,consent,look})});const result=await response.json() as {sent?:boolean;error?:string};if(!response.ok||result.sent!==true)throw Error(result.error||'A code could not be sent.');setSent(true);setCode('');setRetryAt(Date.now()+60000);setNow(Date.now())}catch(problem){setError((problem as Error).message)}finally{setBusy(false)}}
 async function submit(event:React.FormEvent){event.preventDefault();if(!enabled){setBusy(true);setError('');try{const response=await fetch('/api/cabin-callback',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:name.trim(),phone,consent,look})});const result=await response.json() as {error?:string};if(!response.ok)throw Error(result.error||'Please try again.');setSaved(true)}catch(problem){setError((problem as Error).message)}finally{setBusy(false)}return;}if(!sent){await requestCode();return}setBusy(true);setError('');try{const response=await fetch('/api/cabin-access/verify',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({code})});const result=await response.json() as CabinAccess&{error?:string};if(!response.ok||!result.verified)throw Error(result.error||'That code could not be verified.');onVerified({...result,enabled:true})}catch(problem){setError((problem as Error).message)}finally{setBusy(false)}}
 return <dialog ref={dialog} className="cabin-access-dialog" aria-labelledby="access-title" onCancel={event=>{event.preventDefault();onClose()}}>
  <button className="access-close" type="button" onClick={onClose} aria-label="Close phone verification"><X size={22}/></button>
  <ShieldCheck size={30} className="access-icon" aria-hidden="true"/><h2 id="access-title">{sent?'Enter your code.':'Make it your own.'}</h2>
  <p>{sent?`We sent an SMS to +91 ${phone}. Enter the code to unlock customization.`:'Leave your mobile number and Vertra will call you to help customize this cabin.'}</p>
  {saved?<div role="status"><h3>We’ll call you.</h3><p>Your number and selected cabin have been saved for the Vertra team. Our team will help with customization.</p><button className="gold-button" onClick={onClose}>Continue browsing</button></div>:enabled===null?<p role="status"><Loader2 size={18} className="spin"/> Checking verification…</p>:<form onSubmit={submit}>
   <fieldset disabled={busy}>
    {!sent?<><label>Your name<input autoComplete="name" required minLength={2} maxLength={100} value={name} onChange={event=>setName(event.target.value)}/></label><label>Mobile number<div className="access-phone"><span>+91</span><input type="tel" inputMode="numeric" autoComplete="tel-national" required pattern="[6-9][0-9]{9}" maxLength={10} placeholder="10-digit mobile number" value={phone} onChange={event=>setPhone(event.target.value.replace(/\D/g,'').slice(0,10))}/></div></label><label className="access-consent"><input type="checkbox" required checked={consent} onChange={event=>setConsent(event.target.checked)}/><span>I agree to Vertra calling me about my cabin design and, when available, sending a verification SMS. <a href="/privacy" target="_blank" rel="noreferrer">Privacy information</a></span></label></>:<label>Verification code<input autoFocus inputMode="numeric" autoComplete="one-time-code" required pattern="[0-9]{4,10}" minLength={4} maxLength={10} value={code} onChange={event=>setCode(event.target.value.replace(/\D/g,'').slice(0,10))}/></label>}
    {error&&<p className="error" role="alert">{error}</p>}
    <button className="gold-button access-submit" type="submit">{busy?<><Loader2 size={18} className="spin"/> Please wait…</>:sent?'Verify & customize':enabled?'Send verification code':'Request a callback'}</button>
    {sent&&<div className="access-code-actions"><button type="button" disabled={remaining>0} onClick={()=>void requestCode()}>{remaining>0?'Resend in '+remaining+'s':'Resend code'}</button><button type="button" onClick={()=>{setSent(false);setCode('');setError('')}}>Change number</button></div>}
   </fieldset>
  </form>}
 </dialog>
}

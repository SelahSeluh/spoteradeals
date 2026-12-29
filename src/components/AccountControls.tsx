import React,{useState} from 'react';
import {useApp} from '../context/AppContext';
import {LocaleText} from './LocaleText';
export function AccountControls({allowDeletion=true}:{allowDeletion?:boolean}){
 const {logout,setActiveView}=useApp();
 const [mode,setMode]=useState<'password'|'delete'|null>(null),[current,setCurrent]=useState(''),[next,setNext]=useState(''),[confirm,setConfirm]=useState(''),[notice,setNotice]=useState(''),[busy,setBusy]=useState(false);
 const request=async(path:string,input?:unknown)=>{const r=await fetch(path,input===undefined?{cache:'no-store'}:{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(input)});const d=await r.json();if(!r.ok||!d.success)throw new Error(d.message||'Request failed.');return d};
 const reset=()=>{setCurrent('');setNext('');setConfirm('');setMode(null)};
 const run=async(fn:()=>Promise<void>)=>{setBusy(true);setNotice('');try{await fn()}catch(e){setNotice(e instanceof Error?e.message:'Request failed.')}finally{setBusy(false)}};
 const btn='min-h-11 rounded-xl border px-4 py-2 text-sm font-semibold';
 const field='block w-full border rounded-lg p-3 mt-1';
 return <section className="space-y-3 text-start">
 <div className="flex flex-wrap gap-2"><button disabled={busy} className={btn} onClick={()=>{reset();setMode('password')}}><LocaleText value="Change password"/></button><button disabled={busy} className={btn} onClick={()=>void run(async()=>{const data=await request('/api/account/export');const url=URL.createObjectURL(new Blob([JSON.stringify(data.data,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='spotera-account.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);setNotice('Account export downloaded.');})}><LocaleText value="Export my data"/></button>{allowDeletion&&<button disabled={busy} className={btn+' text-red-700'} onClick={()=>{reset();setMode('delete')}}><LocaleText value="Delete account"/></button>}</div>
 {mode&&<form className="space-y-3" onSubmit={e=>{e.preventDefault();void run(async()=>{if(mode==='password'){if(next!==confirm)throw new Error('Passwords do not match.');await request('/api/auth/change-password',{currentPassword:current,newPassword:next});reset();setNotice('Password updated.');}else{await request('/api/account/delete',{password:current,confirm});reset();logout();setActiveView('auth');}})}}>
 {mode==='delete'&&<p className="text-sm text-red-700"><LocaleText value="This permanently disables your account and removes personal contact details. Financial records may be retained. Resolve active bookings or wallet credit with support first."/></p>}
 <label><LocaleText value="Current password"/><input className={field} type="password" autoComplete="current-password" required value={current} onChange={e=>setCurrent(e.target.value)}/></label>
 {mode==='password'?<><label><LocaleText value="New password"/><input className={field} type="password" autoComplete="new-password" minLength={12} maxLength={128} required value={next} onChange={e=>setNext(e.target.value)}/></label><label><LocaleText value="Confirm new password"/><input className={field} type="password" autoComplete="new-password" required value={confirm} onChange={e=>setConfirm(e.target.value)}/></label></>:<label>Type DELETE to confirm<input className={field} required pattern="DELETE" value={confirm} onChange={e=>setConfirm(e.target.value)}/></label>}
 <div className="flex gap-2"><button disabled={busy} className={btn+' bg-blue-800 text-white'} type="submit"><LocaleText value="Confirm"/></button><button disabled={busy} className={btn} type="button" onClick={reset}><LocaleText value="Cancel"/></button></div>
 </form>}{notice&&<p role="status" className="text-sm">{notice}</p>}</section>
}

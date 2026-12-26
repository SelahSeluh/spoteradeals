import {customerText,localizedNumber} from '../lib/customerLocale';
import React,{useEffect,useId,useState} from 'react';
import {Users,Plus,Trash2,ChevronRight,ChevronDown} from 'lucide-react';
import {useApp} from '../context/AppContext';
import type {ChildInfo} from '../types';
export function FamilyProfileEditor({grouped=false}:{grouped?:boolean}={}){
 const {user,setUser,isLoggedIn,setActiveView,language}=useApp();
 const tr=(s:string)=>customerText(s,language);
 const num=(n:number)=>localizedNumber(n,language);
 const panelId=useId();
 const [open,setOpen]=useState(false);
 const [children,setChildren]=useState<ChildInfo[]>([]);
 const [busy,setBusy]=useState(false);
 const [status,setStatus]=useState('');
 useEffect(()=>{setChildren(user.familyProfile?.children||[]);setStatus('')},[user.id,user.familyProfile]);
 useEffect(()=>{setOpen(false)},[user.id,isLoggedIn]);
 async function save(){
  setBusy(true);setStatus('');
  try{const res=await fetch('/api/account/family',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({children})});
   const data=await res.json();if(!res.ok||!data.success)throw Error(data.message||'Save failed');
   setUser(prev=>prev.id===user.id?{...prev,familyProfile:data.familyProfile}:prev);setStatus('Saved to your account');
  }catch(e){setStatus('Could not save. Try again.')}finally{setBusy(false)}
 }
 const editor=<>
  <button type="button" className="spotera-family-row" onClick={()=>{if(!isLoggedIn){setActiveView('auth');return}setOpen(v=>!v)}} aria-expanded={isLoggedIn?open:undefined} aria-controls={isLoggedIn&&open?panelId:undefined}>
   <Users aria-hidden="true"/><span>{tr('Family profiles')}</span>{open&&isLoggedIn?<ChevronDown aria-hidden="true"/>:<ChevronRight aria-hidden="true"/>}
  </button>
  {open&&isLoggedIn&&<div id={panelId} className="spotera-family-panel">
    <p>{tr('Save children’s ages for quicker bookings. Names and birth dates are not needed.')}</p>
    {children.map((child,i)=><div key={child.id} className="spotera-family-child">
      <label>{tr('Child age')} {num(i+1)}<select value={child.age} disabled={busy} onChange={e=>setChildren(v=>v.map(c=>c.id===child.id?{...c,age:Number(e.target.value)}:c))}>{Array.from({length:18},(_,age)=><option key={age} value={age}>{num(age)}</option>)}</select></label>
      <button type="button" className="spotera-family-remove" aria-label={`${tr('Remove child')} ${num(i+1)}`} disabled={busy} onClick={()=>setChildren(v=>v.filter(c=>c.id!==child.id))}><Trash2 size={16}/></button>
    </div>)}
    <div className="spotera-family-actions"><button type="button" disabled={busy||children.length>=10} onClick={()=>setChildren(v=>[...v,{id:crypto.randomUUID(),age:5}])}><Plus size={16}/>{tr('Add child')}</button><button type="button" disabled={busy} onClick={save}>{busy?'…':tr('Save family profile')}</button></div>
    {status&&<p role="status">{tr(status)}</p>}
  </div>}
 </>;
 return grouped?editor:<div className="fn-menu-card">{editor}</div>;
}

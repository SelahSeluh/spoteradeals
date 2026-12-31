import {useEffect,useRef,useState} from 'react';
import {fetchPublicConfig,readInitialPublicConfig} from '../utils/startupData';

export function useCmsSync(content:Record<string,any>,setters:Record<string,(value:any)=>void>,isAdmin:boolean){
  const [status,setStatus]=useState('Loading shared content…');
  const [retry,setRetry]=useState(0);
  const current=useRef(content);current.current=content;
  const settersRef=useRef(setters);settersRef.current=setters;
  const baseline=useRef<Record<string,string>>({});
  const version=useRef<string|null>(null);
  const ready=useRef(false), saving=useRef(false);
  // Only editors need a full serialized snapshot on render. Visitors never publish content.
  const serialized=isAdmin?JSON.stringify(content):'';
  useEffect(()=>{
    let cancelled=false,reading=false,first=true;ready.current=false;
    async function load(){
      if(reading||saving.current)return;reading=true;
      try{
        const usePrime=first&&!isAdmin;first=false;
        const data=await (usePrime?readInitialPublicConfig():fetchPublicConfig(isAdmin));if(cancelled)return;
        version.current=data.contentVersion??null;
        for(const key of Object.keys(current.current)){
          const value=data[key]??current.current[key];
          baseline.current[key]=JSON.stringify(value);
          if(data[key]!==undefined&&data[key]!==null&&baseline.current[key]!==JSON.stringify(current.current[key]))settersRef.current[key](value);
        }
        ready.current=true;setStatus('Saved to shared content');
      }catch{if(!cancelled)setStatus('Shared content unavailable. Changes have not been published.')}finally{reading=false}
    }
    void load();
    const id=isAdmin?undefined:window.setInterval(()=>{if(!document.hidden)void load()},45000+Math.floor(Math.random()*15000));
    const focus=()=>{if(!isAdmin)void load()};window.addEventListener('focus',focus);
    return ()=>{cancelled=true;window.clearInterval(id);window.removeEventListener('focus',focus)};
  },[isAdmin]);
  useEffect(()=>{
    if(!isAdmin||!ready.current)return;
    const patch=Object.fromEntries(Object.entries(content).filter(([key,value])=>JSON.stringify(value)!==baseline.current[key]));
    if(!Object.keys(patch).length)return;
    setStatus('Saving shared content…');
    const timer=window.setTimeout(async()=>{
      if(saving.current){setRetry(i=>i+1);return}saving.current=true;
      try{
        const response=await fetch('/api/admin/content',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({data:patch,version:version.current})});
        const data=await response.json();if(response.status===409){setStatus('Publish conflict: content changed elsewhere. Reload and review before publishing.');return}if(!response.ok||!data.success)throw new Error();
        version.current=data.contentVersion??null;
        for(const [key,value] of Object.entries(patch))baseline.current[key]=JSON.stringify(value);
        setStatus('Saved everywhere · visitors update shortly');
      }catch{setStatus('Save failed. Changes are only on this device. Retry publishing.')}finally{saving.current=false}
    },900);
    return ()=>window.clearTimeout(timer);
  },[serialized,isAdmin,retry,status==='Saved to shared content']);
  return {cmsSaveStatus:status,retryCmsSave:()=>setRetry(i=>i+1)};
}


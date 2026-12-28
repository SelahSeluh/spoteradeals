import React,{useState,useEffect} from 'react';
import {Check,Plus,Trash2,Share2,MapPin,ExternalLink} from 'lucide-react';
import {useApp} from '../context/AppContext';
import {venueDirectory} from '../lib/venueDirectory';
import {customerText,localizedAED,localizedNumber} from '../lib/customerLocale';
import {planKey,readStops,outingTotal,mapsLink,type Stop} from '../lib/outing';

const eventName='spotera-outing-change';
let fallback:Stop[]|undefined;
function read(){
  if(fallback)return fallback;
  try{return readStops(localStorage.getItem(planKey))}catch{return []}
}
export function useStops(){
  const [stops,set]=useState<Stop[]>(read);
  useEffect(()=>{
    const sync=()=>set(read());
    const external=(e:StorageEvent)=>{if(e.key===planKey||e.key===null){fallback=undefined;sync()}};
    window.addEventListener(eventName,sync);
    window.addEventListener('storage',external);
    sync();
    return ()=>{window.removeEventListener(eventName,sync);window.removeEventListener('storage',external)};
  },[]);
  function save(next:Stop[]){
    try{localStorage.setItem(planKey,JSON.stringify(next));fallback=undefined}catch{fallback=next}
    window.dispatchEvent(new Event(eventName));
  }
  return {stops,save};
}
export function PlanToggle({id,stops,save}:ReturnType<typeof useStops>&{id:string}){
  const {language,setActiveView}=useApp();
  const saved=stops.some(s=>s.id===id);
  return <button type="button" onClick={()=>saved?setActiveView('requests'):save([...stops,{id,cost:''}])}
    className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-50 text-blue-900 min-h-11 px-3 text-sm font-bold">
    {saved?<Check size={16}/>:<Plus size={16}/>}{customerText(saved?'View my outing':'Add to outing',language)}
  </button>
}
export function Outing({budget}:{budget:number}){
  const {language,setActiveView}=useApp();
  const tr=(s:string)=>customerText(s,language);
  const money=(n:number)=>localizedAED(n,language);
  const {stops,save}=useStops();
  const [copy,setCopy]=useState('');
  const {total,remaining,missing}=outingTotal(stops,budget);
  const places=stops.map(s=>venueDirectory.find(v=>v.id===s.id)!);
  const text=['Spotera Deals · '+tr('My outing'),...places.map((v,i)=>
    [localizedNumber(i+1,language)+'. '+v.name,v.area+', '+v.city,mapsLink(v),v.source].join('\n'))].join('\n\n');
  async function share(){
    if(navigator.share)try{await navigator.share({text});return}catch(e){if((e as Error).name==='AbortError')return}
    setCopy(text);
  }
  if(!stops.length)return <button type="button" onClick={()=>setActiveView('explore')} className="w-full min-h-11 rounded-xl bg-blue-50 text-blue-900 font-bold p-3">{tr('Explore places for my outing')} →</button>;
  return <section className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 space-y-3">
    <h2 className="font-bold text-xl text-blue-900">{tr('My outing')} · {localizedNumber(stops.length,language)}</h2>
    <p className="text-sm text-slate-600">{tr('Enter your own group estimates. Sharing includes places and links only.')}</p>
    {places.map((v,i)=><div className="border-b border-slate-200 pb-3 space-y-2" key={v.id}>
      <div className="flex justify-between items-center gap-2">
        <div><h3 className="font-bold" dir="auto">{v.name}</h3><p className="text-sm">{v.area} · {tr(v.city)}</p></div>
        <button type="button" aria-label={tr('Remove stop')+' '+v.name} className="p-3 text-red-800" onClick={()=>save(stops.filter(s=>s.id!==v.id))}><Trash2 size={18}/></button>
      </div>
      <div className="flex flex-wrap gap-x-4 gap-y-1 items-center text-sm">
        <label className="flex flex-wrap gap-2 items-center">{tr('Group estimate (AED)')}<input type="number" min="0" max="999999.99" step="0.01" inputMode="decimal" className="border rounded-lg p-2 min-h-11 w-28" placeholder="—" value={stops[i].cost}
          onChange={e=>{const cost=e.target.value;if(/^\d{0,6}(\.\d{0,2})?$/.test(cost))save(stops.map(s=>s.id===v.id?{...s,cost}:s))}}/></label>
        <a className="inline-flex items-center gap-1 min-h-11 font-bold text-blue-800" href={mapsLink(v)} target="_blank" rel="noopener noreferrer"><MapPin size={16}/>{tr('Open map')}</a>
        <a className="inline-flex items-center gap-1 min-h-11 font-bold text-blue-800" href={v.source} target="_blank" rel="noopener noreferrer">{tr('Official source & photos')}<ExternalLink size={15}/></a>
      </div>
    </div>)}
    <div role="status" className="text-sm space-y-1">
      <p>{tr('Estimated subtotal')} <strong>{money(total)}</strong></p>
      {missing>0&&<p className="text-amber-900">{tr('Missing estimates')} · {localizedNumber(missing,language)}</p>}
      {budget>0&&(!missing||remaining<0)&&<p className={remaining<0?'text-red-800':'text-emerald-800'}>{tr(remaining<0?'Over budget':'remaining')} <strong>{money(Math.abs(remaining))}</strong></p>}
    </div>
    <button type="button" onClick={share} className="min-h-11 inline-flex gap-2 items-center font-bold text-blue-900"><Share2 size={18}/>{tr('Share places')}</button>
    {copy&&<textarea className="w-full border rounded-lg p-3" aria-label={tr('Share places')} readOnly rows={5} value={text} onFocus={e=>e.target.select()}/>}
  </section>
}

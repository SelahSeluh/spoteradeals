import {customerText,localizedNumber} from '../lib/customerLocale';
import {translateLiteral} from './LocaleText';
import React,{useState,useMemo,useEffect} from 'react';
import {MapPin,ExternalLink} from 'lucide-react';
import {searchPlaces} from '../lib/venueSearch';
import {PlanToggle,useStops} from './Outing';
import {mapsLink} from '../lib/outing';
import {useApp} from '../context/AppContext';
const categoryPhoto:Record<string,string>={
 'Kids Play Areas':'/home-media/play.jpg',
 'Restaurants':'/places/dining.jpg',
 'Attractions':'/places/skyline.jpg',
 'Entertainment':'/home-media/celebration.jpg',
 'Shopping':'/places/skyline.jpg'
};
export function VenueDirectory({query='',city='All',category='All',initialLimit=12}:{initialLimit?:number;query?:string;city?:string;category?:string}){
 const outing=useStops(); const {language}=useApp();const tr=(s:string)=>customerText(s,language);const [limit,setLimit]=useState(initialLimit);const venues=useMemo(()=>{
   const matches=searchPlaces(query,city,category,language);
   if(query.trim()||category!=='All')return matches;
   // Show a mix on the first screen without changing filtered results.
   const cafe=(name:string)=>/caf[e\u00e9]|coffee/i.test(name);
   const first=new Set([
     matches.find(v=>v.category==='Restaurants'&&!cafe(v.name)),
     matches.find(v=>v.category==='Attractions'),
     matches.find(v=>v.category==='Kids Play Areas'),
     matches.find(v=>cafe(v.name))
   ].filter((v):v is typeof matches[number]=>Boolean(v)));
   return [...first,...matches.filter(v=>!first.has(v))];
 },[query,city,category,language]);
 useEffect(()=>setLimit(initialLimit),[query,city,category,initialLimit]);
 if(!venues.length)return null;
 return <section aria-label={tr('Venue directory')} className="mt-6 mb-8 space-y-3"><h2 className="text-xl font-bold text-[#123b76]">{tr('Places to discover')} ({localizedNumber(venues.length,language)})</h2><p className="text-sm text-slate-600">{tr('Independent discovery listings. For current prices, availability and real venue photos, visit the official source. No Spotera booking or partnership is implied.')}</p><div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">{venues.slice(0,limit).map(v=><article key={v.id} className="rounded-xl border border-slate-200 bg-white overflow-hidden flex flex-col gap-2"><div className="relative aspect-[16/9] overflow-hidden bg-gradient-to-br from-blue-100 to-orange-100"><img src={/caf[e\u00e9]|coffee/i.test(v.name)?'/places/cafe.jpg':categoryPhoto[v.category]} alt={tr('Representative category photo, not a photograph of this venue')} loading="lazy" decoding="async" className="h-full w-full object-cover" onError={e=>{e.currentTarget.style.display='none'}}/><span className="absolute bottom-2 left-2 rounded-md bg-white/95 px-2 py-1 text-[11px] font-semibold text-slate-800">{tr('Illustrative photo · not this venue')}</span></div><div className="px-4 pt-2 flex flex-col gap-2"><h3 className="font-bold text-[#123b76]">{v.name}</h3><p className="flex items-center gap-1 text-xs text-slate-600"><MapPin size={14}/><span><bdi>{translateLiteral(v.area,language)}</bdi>, <bdi>{translateLiteral(v.city,language)}</bdi></span></p><p className="text-sm text-slate-700 flex-1">{tr(v.description)}</p><div className="flex flex-wrap gap-x-4 items-center"><a className="text-sm font-bold text-[#164b93] flex items-center gap-2 min-h-11" href={v.source} target="_blank" rel="noopener noreferrer">{tr('Official source & photos')} <ExternalLink size={14}/></a><a href={mapsLink(v)} target="_blank" rel="noopener noreferrer" className="text-sm font-bold text-blue-800 inline-flex items-center gap-1 min-h-11"><MapPin size={15}/>{tr('Open map')}</a></div><PlanToggle id={v.id} {...outing}/></div></article>)}</div>{venues.length>limit&&<button className="fn-outline min-h-11" onClick={()=>setLimit(n=>n+12)}>{tr('Show more places')}</button>}</section>
}

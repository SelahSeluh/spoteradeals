import {customerText,localizedNumber} from '../lib/customerLocale';
import {translateLiteral} from './LocaleText';
import React,{useState,useMemo} from 'react';
import {MapPin,ExternalLink} from 'lucide-react';
import {findDirectoryVenues} from '../lib/venueDirectory';
import {useApp} from '../context/AppContext';
export function VenueDirectory({query='',city='All',category='All',initialLimit=12}:{initialLimit?:number;query?:string;city?:string;category?:string}){
 const {language}=useApp();const tr=(s:string)=>customerText(s,language);const [limit,setLimit]=useState(initialLimit);const venues=useMemo(()=>findDirectoryVenues(query,city,category),[query,city,category]);
 if(!venues.length)return null;
 return <section aria-label={tr('Venue directory')} className="mt-6 mb-8 space-y-3"><h2 className="text-xl font-bold text-[#123b76]">{tr('Places to discover')} ({localizedNumber(venues.length,language)})</h2><p className="text-sm text-slate-600">{tr('Independent discovery listings. For current prices, availability and real venue photos, visit the official source. No Spotera booking or partnership is implied.')}</p><div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">{venues.slice(0,limit).map(v=><article key={v.id} className="rounded-xl border border-slate-200 bg-white p-4 flex flex-col gap-2"><h3 className="font-bold text-[#123b76]">{v.name}</h3><p className="flex items-center gap-1 text-xs text-slate-600"><MapPin size={14}/><bdi>{translateLiteral(v.area,language)}</bdi>, {translateLiteral(v.city,language)}</p><p className="text-sm text-slate-700 flex-1">{tr(v.description)}</p><a className="text-sm font-bold text-[#164b93] flex items-center gap-2 min-h-11" href={v.source} target="_blank" rel="noopener noreferrer">{tr('Official source & photos')} <ExternalLink size={14}/></a></article>)}</div>{venues.length>limit&&<button className="fn-outline min-h-11" onClick={()=>setLimit(n=>n+12)}>{tr('Show more places')}</button>}</section>
}

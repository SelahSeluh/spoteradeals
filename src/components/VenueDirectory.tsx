import React,{useState} from 'react';
import {MapPin,ExternalLink} from 'lucide-react';
import {findDirectoryVenues} from '../lib/venueDirectory';
import {useApp} from '../context/AppContext';
export function VenueDirectory({query='',city='All',category='All'}:{query?:string;city?:string;category?:string}){
 const {language}=useApp();const ar=language==='ar';const [limit,setLimit]=useState(12);const venues=findDirectoryVenues(query,city,category);
 if(!venues.length)return null;
 return <section aria-label={ar?'دليل الأماكن':'Venue directory'} className="mt-6 mb-8 space-y-3"><h2 className="text-xl font-bold text-[#123b76]">{ar?'أماكن للاكتشاف':'Places to discover'} ({venues.length})</h2><p className="text-sm text-slate-600">{ar?'دليل مستقل. راجع الموقع الرسمي للأسعار والصور والتوافر.':'Independent discovery listings. For current prices, availability and real venue photos, visit the official source. No Spotera booking or partnership is implied.'}</p><div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">{venues.slice(0,limit).map(v=><article key={v.id} className="rounded-xl border border-slate-200 bg-white p-4 flex flex-col gap-2"><h3 className="font-bold text-[#123b76]">{v.name}</h3><p className="flex items-center gap-1 text-xs text-slate-600"><MapPin size={14}/>{v.area}, {v.city}</p><p className="text-sm text-slate-700 flex-1">{v.description}</p><a className="text-sm font-bold text-[#164b93] flex items-center gap-2 min-h-11" href={v.source} target="_blank" rel="noopener noreferrer">{ar?'الموقع والصور':'Official source & photos'} <ExternalLink size={14}/></a></article>)}</div>{venues.length>limit&&<button className="fn-outline min-h-11" onClick={()=>setLimit(n=>n+12)}>{ar?'عرض المزيد':'Show more places'}</button>}</section>
}

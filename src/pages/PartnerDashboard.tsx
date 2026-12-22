import {VenueRequestInbox} from '../components/FamilyRequestTools';
import {LocaleText} from '../components/LocaleText';
import React,{useState} from 'react';
import {useApp} from '../context/AppContext';
import {BusinessOperations} from '../components/BusinessOperations';
export const PartnerDashboard=()=>{
 const {isPartnerAuthenticated,setActiveView,logout}=useApp();
 const [tab,setTab]=useState<'bookings'|'requests'>('bookings');
 return <main className="paper-partner max-w-6xl mx-auto p-4 sm:p-6 space-y-5"><header className="spotera-workspace-header"><div><h1 className="text-2xl font-bold"><LocaleText value="Business portal"/></h1><p className="text-sm text-slate-600">Manage your venue's reservations and offers.</p></div><div className="spotera-workspace-actions"><button onClick={()=>setActiveView('home')}>View homepage</button>{isPartnerAuthenticated&&<button className="spotera-signout" onClick={logout}>Sign out</button>}</div></header>
 {isPartnerAuthenticated?<><nav className="flex gap-2 flex-wrap" aria-label="Business sections">{(['bookings','requests'] as const).map(t=><button key={t} aria-pressed={tab===t} onClick={()=>setTab(t)} className={'rounded-xl px-4 py-3 font-bold '+(tab===t?'bg-blue-700 text-white':'border bg-white text-blue-800')}>{t==='bookings'?'Bookings & QR scanner':'Customer requests'}</button>)}</nav>{tab==='bookings'?<BusinessOperations/>:<VenueRequestInbox/>}</>:<div className="rounded-2xl bg-white border p-6 space-y-4"><p><LocaleText value="Sign in with the business account provided by your SpoteraDeals administrator."/></p><button onClick={()=>setActiveView('auth')} className="bg-blue-700 text-white px-5 py-3 rounded-xl">Business sign in</button></div>}</main>
};

import {VenueRequestInbox} from '../components/FamilyRequestTools';
import {LocaleText} from '../components/LocaleText';
import React from 'react';
import {useApp} from '../context/AppContext';
import {BusinessOperations} from '../components/BusinessOperations';
export const PartnerDashboard=()=>{const {isPartnerAuthenticated,setActiveView,partnerLogout}=useApp();return <main className="paper-partner max-w-6xl mx-auto p-4 sm:p-6 space-y-5"><div className="flex justify-between gap-3"><h1 className="text-2xl font-bold"><LocaleText value={"Business portal"}/></h1><button onClick={()=>setActiveView('home')}><LocaleText value={"Home"}/></button></div>{isPartnerAuthenticated?<><BusinessOperations/><VenueRequestInbox/><button onClick={()=>{partnerLogout();setActiveView('auth')}} className="underline"><LocaleText value={"Sign out"}/></button></>:<div className="rounded-2xl bg-white border p-6 space-y-4"><p><LocaleText value={"Sign in with the business account provided by your SpoteraDeals administrator."}/></p><button onClick={()=>setActiveView('auth')} className="bg-blue-700 text-white px-5 py-3 rounded-xl"><LocaleText value={"Business sign in"}/></button></div>}</main>};

import React from 'react';
import {Ticket,Wallet} from 'lucide-react';
import {useApp} from '../context/AppContext';
import {useDesignText} from './DesignPrimitives';
import {customerText} from '../lib/customerLocale';
import {accountAuthReasons,type AccountDestination} from '../utils/accountAccess';

export function GuestAccountPanel({destination}:{destination:AccountDestination}){
  const {requireUserAuth,setActiveView,language}=useApp();
  const d=useDesignText();
  const Icon=destination==='bookings'?Ticket:Wallet;
  return <section aria-labelledby="guest-account-title" className="spotera-guest-account w-full max-w-md mx-auto rounded-xl border border-[#ceddee] bg-[#f5f9ff] p-5 sm:p-7 text-center flex flex-col items-center gap-3">
    <div className="grid place-items-center w-16 h-16 rounded-xl bg-[#EBF2FF] text-[#103D80]"><Icon size={32} aria-hidden="true"/></div>
    <h2 id="guest-account-title" className="text-xl font-bold text-[#103D80]">{destination==='bookings'?d('waiting'):d('loyalty')}</h2>
    <p className="text-sm text-[#173b70] leading-relaxed max-w-xs">{customerText(accountAuthReasons[destination],language)}</p>
    <button type="button" className="w-full min-h-[48px] rounded-lg bg-[#ff7417] text-[#112846] font-bold px-3 py-2.5" onClick={()=>requireUserAuth(accountAuthReasons[destination],()=>setActiveView(destination))}>{d('login')} / {d('register')}</button>
    <button type="button" className="w-full min-h-[44px] rounded-lg border border-[#ceddee] text-[#103D80] font-semibold px-3 py-2" onClick={()=>setActiveView('explore')}>{d('guest')}</button>
  </section>;
}

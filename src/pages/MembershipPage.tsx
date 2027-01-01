import {readAuthStatus} from '../services/authStatus';
import {LocaleText} from '../components/LocaleText';
import React from 'react';
import { Crown, CheckCircle2, Sparkles, ShieldCheck, Zap, Gift } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const MembershipPage: React.FC = () => {
  const {user,setActiveView,isLoggedIn}=useApp();
  const [test,setTest]=React.useState(false);
  const [busy,setBusy]=React.useState(false);
  const [verified,setVerified]=React.useState(false);
  const [message,setMessage]=React.useState('');
  async function review(start:boolean){
    if(!isLoggedIn){setActiveView('auth');return}
    setBusy(true);setMessage('');
    try{
      const response=await fetch('/api/vip/test',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({start})});
      const data=await response.json();
      if(!response.ok)throw new Error();
      if(start&&data.url?.startsWith('https://checkout.stripe.com/')){window.location.assign(data.url);return}
      setVerified(data.until>Date.now());
      if(start&&!data.until)setMessage('Test subscription not verified.');
    }catch{setMessage('VIP test service unavailable.')}
    finally{setBusy(false)}
  }
  React.useEffect(()=>{
    let mounted=true;
    void readAuthStatus().then(data=>{
      if(mounted&&data.vipTest===true){setTest(true);if(isLoggedIn)void review(false)}
    }).catch(()=>{});
    return ()=>{mounted=false};
  },[isLoggedIn,user.id]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-12">
      {/* Banner */}
      <div className="bg-gradient-to-r from-[#0C5CAB] via-[#1067BE] to-[#0A4D92] text-white p-10 rounded-3xl shadow-xl text-center space-y-4 relative overflow-hidden">
        <div className="w-16 h-16 rounded-2xl bg-white text-[#0C5CAB] mx-auto flex items-center justify-center shadow-lg">
          <Crown className="w-8 h-8 text-[#0C5CAB]" />
        </div>
        <div className="space-y-2">
          <h1 className="text-3xl sm:text-4xl font-black font-sans text-white"><LocaleText value={"SpoteraDeals VIP Family Pass"}/></h1>
          <p className="text-xs sm:text-sm text-blue-100 font-medium max-w-2xl mx-auto"><LocaleText value={"Planned annual family membership. Benefits and availability will be confirmed before subscriptions open."}/></p>
        </div>
      </div>


      {/* Pricing Plans Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
        {/* Free Plan */}
        <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6 flex flex-col justify-between">
          <div className="space-y-4">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block"><LocaleText value={"Standard Pass"}/></span>
            <div className="text-3xl font-black text-slate-900"><LocaleText value={"FREE"}/></div>
            <p className="text-xs text-slate-500"><LocaleText value={"Perfect for occasional weekend family outings."}/></p>

            <ul className="space-y-3 text-xs text-slate-700 pt-4 border-t border-slate-100">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" /><LocaleText value={"Browse & claim standard coupons"}/></li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" /><LocaleText value={"Book venue activity time slots"}/></li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" /><LocaleText value={"Digital QR code wallet"}/></li>
            </ul>
          </div>

          <button
            disabled
            className="w-full py-3 bg-slate-100 text-slate-400 font-bold rounded-2xl text-xs"
          >
            {user.membership === 'Free' ? 'Current Active Plan' : 'Free Plan'}
          </button>
        </div>

        {/* VIP Premium Plan */}
        <div className="bg-gradient-to-br from-[#0C5CAB] via-[#094887] to-[#063462] text-white p-8 rounded-3xl shadow-xl border border-blue-400/40 space-y-6 flex flex-col justify-between relative overflow-hidden">

          <div className="space-y-4">
            <span className="text-xs font-bold text-amber-300 uppercase tracking-wider block flex items-center gap-1">
              <Crown className="w-4 h-4 text-amber-300" /><LocaleText value={"SpoteraDeals VIP Pass"}/></span>
            <div className="text-3xl font-black text-white flex items-baseline gap-1">
              <span><LocaleText value={"AED 199"}/></span>
              <span className="text-xs text-blue-200 font-medium"><LocaleText value={"/ year"}/></span>
            </div>
            <p className="text-xs text-blue-100"><LocaleText value={"Covers 2 Adults + up to 4 Children."}/></p>

            <ul className="space-y-3 text-xs text-blue-50 pt-4 border-t border-white/10">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-amber-300" /><LocaleText value={"Selected VIP offers (subject to availability)"}/></li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-amber-300" /><LocaleText value={"Planned camp registration benefits"}/></li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-amber-300" /><LocaleText value={"Planned booking fee benefits"}/></li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-amber-300" /><LocaleText value={"Planned birthday venue benefits"}/></li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-amber-300" /><LocaleText value={"Planned VIP support"}/></li>
            </ul>
          </div>

          {test?<button type="button" disabled={busy||verified} onClick={()=>review(true)} className="w-full py-3.5 bg-white text-[#0C5CAB] font-extrabold rounded-2xl">{verified?"Sandbox subscription verified":"Test annual checkout (sandbox only)"}</button>:<button
            disabled
            className="w-full py-3.5 bg-white disabled:opacity-75 text-[#0C5CAB] font-extrabold rounded-2xl text-xs shadow-xl transition-all cursor-not-allowed"
          >
            <LocaleText value={user.membership === 'VIP Family Pass' ? 'Current VIP member' : 'Online VIP subscriptions coming soon'}/>
          </button>}
          {message&&<p role="status">{message}</p>}
          <p className="text-xs text-blue-100"><LocaleText value="No payment will be taken and no membership will activate here until secure subscriptions are available."/></p>
          <button onClick={()=>setActiveView('contact')} type="button" className="underline text-sm text-white"><LocaleText value="Contact support"/></button>
        </div>
      </div>
    </div>
  );
};

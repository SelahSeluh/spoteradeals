import {PartnerSupport} from '../components/PartnerSupport';
import {VenueRequestInbox} from '../components/FamilyRequestTools';
import {LocaleText} from '../components/LocaleText';
import React,{useState} from 'react';
import {useApp} from '../context/AppContext';
import {BusinessOperations} from '../components/BusinessOperations';
import {PaperWordmark} from '../components/Navbar';
import {LanguagePicker} from '../components/DesignPrimitives';
import {CalendarCheck,MessageSquare} from 'lucide-react';
export const PartnerDashboard=({preview=false}:{preview?:boolean})=>{
 const {isPartnerAuthenticated,isAdminAuthenticated,setActiveView,logout,businesses}=useApp();
 const readOnly=preview&&isAdminAuthenticated;
 const [tab,setTab]=useState<'bookings'|'requests'|'support'>('bookings'),[requests,setRequests]=useState(0),[businessId,setBusinessId]=useState('');
 const venue=businesses.find(b=>b.id===businessId&&b.status==='approved')||businesses.find(b=>b.status==='approved');
 const accessible=isPartnerAuthenticated||readOnly;
 return <main className="paper-partner max-w-6xl mx-auto p-4 sm:p-6 space-y-5"><header className="spotera-workspace-header"><div><PaperWordmark/><h1 className="text-2xl font-bold"><LocaleText value="Business portal"/></h1></div><div className="spotera-workspace-actions"><LanguagePicker/>{readOnly?<button onClick={()=>setActiveView('admin')}>Back to admin</button>:<><button onClick={()=>setActiveView('home')}>View customer homepage</button>{accessible&&<button className="spotera-signout" onClick={logout}>Sign out</button>}</>}</div></header>
 {readOnly&&<section className="rounded-xl border border-blue-200 bg-blue-50 p-3 space-y-2"><strong>Admin preview — no live changes</strong><p className="text-sm">See the exact business layout. Bookings and request counts are hidden in preview; no customer details are exposed.</p>{venue&&<label className="block text-sm">Preview business<select className="block w-full bg-white rounded-xl border p-3 mt-1" value={venue.id} onChange={e=>setBusinessId(e.target.value)}>{businesses.filter(b=>b.status==='approved').map(b=><option key={b.id} value={b.id}>{b.name}</option>)}</select></label>}</section>}
 {accessible?<><nav className="spotera-partner-tabs" aria-label="Business sections"><button aria-pressed={tab==='bookings'} onClick={()=>setTab('bookings')}><CalendarCheck size={19}/> Sales & bookings</button><button aria-pressed={tab==='requests'} onClick={()=>setTab('requests')}><MessageSquare size={19}/> Customer requests {requests>0&&<span className="spotera-request-count" aria-label={requests+' unanswered requests'}>{requests}</span>}</button><button aria-pressed={tab==='support'} onClick={()=>setTab('support')}>Help & support</button></nav>
 <div hidden={tab!=='bookings'}><BusinessOperations preview={readOnly} previewBusinessId={venue?.id}/></div>
 <div hidden={tab!=='support'}><PartnerSupport preview={readOnly}/></div><div hidden={tab!=='requests'}><VenueRequestInbox preview={readOnly} onPendingCount={setRequests}/></div></>:<div className="rounded-2xl bg-white border p-6 space-y-4"><h2 className="text-xl font-bold"><LocaleText value="Grow your business with SpoteraDeals"/></h2><p><LocaleText value="Reach UAE customers looking for dining, attractions and experiences. Approved partners receive a business workspace for bookings, QR redemption, and customer requests."/></p><div className="rounded-xl bg-blue-50 p-4 space-y-2"><h3 className="font-bold"><LocaleText value="Become a venue partner"/></h3><p className="text-sm"><LocaleText value="Tell us your venue name, location, business contact and offer types. Our team reviews your application and agrees commercial terms before issuing business access. Do not send passwords or license copies through this form."/></p><button className="bg-blue-800 text-white px-5 py-3 rounded-xl font-bold" onClick={()=>{try{sessionStorage.setItem('spotera_contact_subject','Partner enquiry')}catch{};setActiveView('contact')}}><LocaleText value="Request partnership"/></button></div><p><LocaleText value="Sign in with the business account provided by your SpoteraDeals administrator."/></p><button onClick={()=>setActiveView('auth')} className="bg-blue-800 text-white px-5 py-3 rounded-xl font-bold">Business sign in</button></div>}</main>
};


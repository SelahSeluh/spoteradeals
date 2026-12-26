import React,{useRef,useState,useEffect} from 'react';
import {useApp} from '../context/AppContext';
import type {MerchantApplication as Application} from '../server/merchantApplications';
import {LocaleText} from './LocaleText';
const cities=['Dubai','Abu Dhabi','Sharjah','Ajman','Ras Al Khaimah','Fujairah','Umm Al Quwain'];
const categories=['Dining','Attractions','Family & play','Wellness & beauty','Sports & adventure','Other'];
const field='w-full bg-white rounded-xl border border-slate-300 p-3 mt-1';
export function MerchantApplication(){
 const {language}=useApp();const t=(en:string,ar:string)=>language==='ar'?ar:en;
 const [sent,setSent]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState('');const inFlight=useRef(false);
 async function submit(e:React.FormEvent<HTMLFormElement>){e.preventDefault();if(inFlight.current)return;const form=new FormData(e.currentTarget);inFlight.current=true;setBusy(true);setError('');
 try{const res=await fetch('/api/partner/apply',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...Object.fromEntries(form),consent:form.has('consent')})});const data=await res.json();if(!res.ok||!data.success)throw new Error(res.status===429?t('Please wait 15 minutes before trying again.','يرجى الانتظار 15 دقيقة.'):t('Application could not be saved. Check your details and try again.','تعذر حفظ الطلب، تحقق من البيانات وحاول مرة أخرى.'));setSent(true)}catch(e){setError(e instanceof Error?e.message:t('Unable to submit.','تعذر الإرسال.'))}finally{inFlight.current=false;setBusy(false)}}
 if(sent)return <div role="status" className="rounded-xl bg-emerald-50 p-4"><h3 className="font-bold">{t('Application received','تم استلام طلبك')}</h3><p>{t('Our team will review your business and contact you about the next steps. Your account is not active yet.','سيراجع فريقنا طلبك ويتواصل معك بشأن الخطوات التالية. حسابك غير مفعل بعد.')}</p></div>;
 return <form onSubmit={submit} className="grid sm:grid-cols-2 gap-3">
 <div className="sm:col-span-2 rounded-xl bg-blue-50 p-3 text-sm text-blue-950"><strong>{t('Apply → Confirm offer terms → Activate your workspace','قدم الطلب ← أكد شروط العرض ← فعّل مساحة العمل')}</strong><p className="mt-1">{t('No account or payment is needed to apply. We will confirm the business, licence, rates and availability before enabling bookings.','لا تحتاج إلى حساب أو دفع لتقديم الطلب. سنتحقق من النشاط والرخصة والأسعار والتوفر قبل تفعيل الحجز.')}</p></div>
 <label>{t('Business name','اسم النشاط التجاري')}<input name="businessName" required minLength={2} maxLength={120} autoComplete="organization" className={field}/></label>
 <label>{t('Contact person','اسم المسؤول')}<input name="contactName" required minLength={2} maxLength={100} autoComplete="name" className={field}/></label>
 <label>{t('Business email','البريد الإلكتروني')}<input name="email" required type="email" maxLength={254} autoComplete="email" className={field}/></label>
 <label>{t('Business phone','هاتف النشاط')}<input name="phone" required type="tel" minLength={7} maxLength={30} autoComplete="tel" className={field}/></label>
 <label>{t('Emirate','الإمارة')}<select name="city" required className={field}>{cities.map(c=><option key={c}>{c}</option>)}</select></label>
 <label>{t('Business category','نوع النشاط')}<select name="category" required className={field}>{categories.map(c=><option key={c}>{c}</option>)}</select></label>
 <div hidden aria-hidden="true"><input name="website" tabIndex={-1} autoComplete="off"/></div>
 <label className="sm:col-span-2 flex gap-2 text-sm items-start"><input name="consent" required type="checkbox" className="mt-1"/>{t('I agree to be contacted about my application.','أوافق على التواصل معي بشأن طلبي.')}</label>
 {error&&<p role="alert" className="sm:col-span-2 text-red-700">{error}</p>}
 <button disabled={busy} className="sm:col-span-2 bg-blue-800 text-white rounded-xl p-3 font-bold">{busy?t('Submitting…','جارٍ الإرسال…'):t('Submit application','إرسال الطلب')}</button>
 </form>
}
export function MerchantApplicationInbox(){
 const [items,setItems]=useState<Application[]>([]),[error,setError]=useState(''),[loaded,setLoaded]=useState(false),[busy,setBusy]=useState(false);
 async function load(){setError('');try{const res=await fetch('/api/admin/merchant-applications');const d=await res.json();if(!res.ok||!d.success)throw new Error('Unable to load applications.');setItems(d.applications);setLoaded(true)}catch(e){setError(e instanceof Error?e.message:'Unable to load applications.')}}
 useEffect(()=>{void load()},[]);
 async function review(id:string){setBusy(true);try{const r=await fetch('/api/admin/merchant-applications',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id})});if(!r.ok)throw new Error('Unable to update application.');await load()}catch(e){setError(e instanceof Error?e.message:'Unable to update application.')}finally{setBusy(false)}}
 return <section className="space-y-3 border rounded-xl p-4"><div className="flex justify-between items-center"><h3 className="font-bold">Partner applications {items.filter(a=>a.status==='new').length>0&&'('+items.filter(a=>a.status==='new').length+' new)'}</h3><button className="underline" onClick={()=>void load()}>Refresh</button></div>{error&&<p role="alert">{error}</p>}{loaded&&!items.length&&<p className="text-sm text-slate-500">No applications yet.</p>}{items.map(a=><div key={a.id} className="border-t pt-3 text-sm break-words"><strong>{a.businessName}</strong> · {a.city} · {a.category}<p>{a.contactName} · {a.email} · {a.phone}</p><p>{new Date(a.createdAt).toLocaleDateString()} · {a.status}</p>{a.status==='new'&&<button disabled={busy} className="text-blue-800 underline" onClick={()=>void review(a.id)}>Mark reviewed</button>}</div>)}</section>
}

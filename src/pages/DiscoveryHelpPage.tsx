import React,{useState} from 'react';
import {Search,Ticket,CreditCard,RotateCcw,Store,UserRound,Mail,ChevronRight} from 'lucide-react';
import {useApp} from '../context/AppContext';
import {PageTitle,useDesignText} from '../components/DesignPrimitives';
import {PaymentPolicy} from '../components/PaymentPolicy';
export function DiscoveryHelpPage(){const {setActiveView,language}=useApp();const d=useDesignText();const [search,setSearch]=useState('');const [opened,setOpened]=useState<string|null>(null);const items=[{key:'bookingHelp',icon:Ticket,to:'bookings'},{key:'paymentStatus',icon:CreditCard,to:'bookings'},{key:'refundPoints',icon:RotateCcw,to:'rewards'},{key:'venueContact',icon:Store,to:'explore'},{key:'accountAccess',icon:UserRound,to:'auth'}] as const;return <section className="fn-narrow"><PageTitle title={d('helpHeadline')} subtitle={d('help')} back/><label className="fn-search"><Search/><input placeholder={d('searchHelp')} aria-label={d('searchHelp')} value={search} onChange={e=>setSearch(e.target.value)}/></label><div className="fn-menu-card">{items.filter(i=>d(i.key).toLowerCase().includes(search.toLowerCase())).map(({key,icon:Icon,to})=><React.Fragment key={key}><button aria-expanded={opened===key} onClick={()=>setOpened(opened===key?null:key)}><Icon/><span>{d(key)}</span><ChevronRight/></button>{opened===key&&<div className="fn-faq-answer">{key==='refundPoints'&&<PaymentPolicy language={language}/>}<button className="fn-outline" onClick={()=>setActiveView(to)}>{d(key==='venueContact'?'explore':key==='accountAccess'?'login':key==='refundPoints'?'wallet':'myPasses')} →</button></div>}</React.Fragment>)}</div><button className="fn-primary" onClick={()=>setActiveView('contact')}><Mail size={20}/>{d('contactSupport')}</button></section>}
export function DiscoveryContactPage(){
 const {language,user,isLoggedIn}=useApp();const d=useDesignText();const ar=language==='ar';
 const t=(en:string,arabic:string)=>ar?arabic:en;
 const [name,setName]=useState(isLoggedIn?user.name||'':''),[email,setEmail]=useState(isLoggedIn?user.email||'':''),[subject,setSubject]=useState(()=>{try{const partner=sessionStorage.getItem('spotera_contact_subject')==='Partner enquiry';return partner?'Partner enquiry':'General enquiry'}catch{return 'General enquiry'}}),[message,setMessage]=useState(''),[website,setWebsite]=useState('');
 React.useEffect(()=>{try{sessionStorage.removeItem('spotera_contact_subject')}catch{}},[]);
 const [busy,setBusy]=useState(false),[sent,setSent]=useState(false),[error,setError]=useState('');
 async function submit(e:React.FormEvent){e.preventDefault();if(busy)return;setBusy(true);setSent(false);setError('');
  try{const r=await fetch('/api/support',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name,email,subject,message,website}),signal:AbortSignal.timeout(20000)});const data=await r.json();
   if(!r.ok||data.success!==true)throw new Error(r.status===429?t('Too many messages. Please wait 15 minutes.','رسائل كثيرة. يرجى الانتظار 15 دقيقة.'):t('We could not confirm delivery. Please try again later.','لم نتمكن من تأكيد الإرسال. يرجى المحاولة لاحقاً.'));
   setSent(true);setMessage('');
  }catch(e){setError(e instanceof Error&&e.name==='Error'?e.message:t('Connection interrupted. Please try again later.','انقطع الاتصال. يرجى المحاولة لاحقاً.'))}finally{setBusy(false)}
 }
 const field='w-full rounded-xl border border-slate-300 bg-white px-3 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500';
 return <section className="fn-narrow"><PageTitle title={d('contactSupport')} back/><div className="fn-history-card"><h2>{t('Send us a message','أرسل لنا رسالة')}</h2><p>{t('Our support team receives your message directly. We can reply to the email you provide.','يتلقى فريق الدعم رسالتك مباشرة ويمكنه الرد على بريدك الإلكتروني.')}</p>
 <form onSubmit={submit} className="flex flex-col gap-3 mt-4">
 <label className="text-sm font-semibold">{t('Your name','اسمك')}<input className={field} autoComplete="name" required maxLength={100} value={name} onChange={e=>setName(e.target.value)}/></label>
 <label className="text-sm font-semibold">{t('Your email','بريدك الإلكتروني')}<input className={field} type="email" dir="ltr" autoComplete="email" required maxLength={254} value={email} onChange={e=>setEmail(e.target.value)}/></label>
 <label className="text-sm font-semibold">{t('Subject','الموضوع')}<select className={field} value={subject} onChange={e=>setSubject(e.target.value)}>{[['General enquiry','استفسار عام'],['Booking or payment','الحجز أو الدفع'],['Refund points','نقاط الاسترداد'],['Account access','الوصول إلى الحساب'],['Partner enquiry','استفسار الشراكة'],['Feedback','ملاحظات']].map(([en,a])=><option key={en} value={en}>{t(en,a)}</option>)}</select></label>
 <label className="text-sm font-semibold">{t('Message','الرسالة')}<textarea className={field} rows={5} required minLength={10} maxLength={2000} value={message} onChange={e=>setMessage(e.target.value)}/></label><div hidden aria-hidden="true"><label>Website<input tabIndex={-1} autoComplete="off" value={website} onChange={e=>setWebsite(e.target.value)}/></label></div>
 <p className="text-xs text-slate-600">{t('Please do not include passwords, card numbers or verification codes.','لا تتضمن كلمات المرور أو أرقام البطاقات أو رموز التحقق.')}</p>
 {error&&<p role="alert" className="text-red-700">{error}</p>}{sent&&<p role="status" className="text-emerald-700">{t('Thank you! Your message was accepted for delivery to support.','شكراً! تم قبول رسالتك لإرسالها إلى الدعم.')}</p>}
 <button className="fn-primary" type="submit" disabled={busy}><Mail size={20}/>{busy?t('Sending…','جارٍ الإرسال…'):t('Send message','إرسال الرسالة')}</button></form></div></section>
}


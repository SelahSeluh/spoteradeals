import type { IncomingMessage,ServerResponse } from 'node:http';
import {generateText} from 'ai';
export function helpReply(question:string,locale?:unknown){
 const ar=/[\u0600-\u06ff]/.test(question)||(!/[a-z]/i.test(question)&&locale==='ar');
 const refund=/refund|cancel|points|wallet|استرداد|إلغاء|نقاط|محفظة/i.test(question);
 const booking=/book|payment|pay|ticket|qr|apple pay|حجز|دفع|تذكرة/i.test(question);
 const discovery=/dubai|abu dhabi|activities|indoor|outdoor|family|children|kids|budget|aed|restaurant|dining|دبي|أبوظبي|أنشطة|أطفال|عائلة|مطاعم|درهم/i.test(question);
 const support=/support|contact|partner|merchant|sign in|login|account|password|دعم|تواصل|شريك|حساب|كلمة المرور/i.test(question);
 const answers:string[]=[ar?'وضع المساعدة: الذكاء الاصطناعي غير متاح مؤقتاً.':'Help mode: the AI service is temporarily unavailable.'];
 if(refund)answers.push(ar?'يمكن إلغاء الحجوزات المؤهلة غير المستخدمة وتحويل المبلغ المدفوع إلى نقاط استرداد (100 نقطة = درهم واحد). الحجوزات غير المدفوعة لا تحصل على نقاط. راجع الدعم للاستثناءات.':'Eligible unused paid bookings can be cancelled for refund points (100 points = AED 1). Unpaid cancellations receive no points. Contact support for exceptions.');
 if(booking)answers.push(ar?'سجّل الدخول واختر العرض والتاريخ. لا تصدر تذكرة أو رمز QR إلا بعد التحقق من الدفع. تحقق من حالة الدفع في الموقع.':'Sign in, choose an offer and date, and use the payment option shown. A ticket or QR is issued only after verified payment. Check the site for current checkout availability.');
 if(discovery)answers.push(ar?'استكشف العروض حسب المدينة والميزانية والفئة. للأنشطة الداخلية، ابحث عن مناطق اللعب والمتاحف والمعالم المغلقة. تحقق من سعر العرض وتوافره وشروط المكان.':'In Explore, filter by emirate, budget and category. For indoor outings consider play areas, museums and indoor attractions. Check each listed price, availability and venue terms.');
 if(support||answers.length===1)answers.push(ar?'للمساعدة بشأن حسابك أو الحجز، راسل support@spoteradeals.com أو افتح صفحة المساعدة. يمكنك تصفح العروض من استكشف.':'For account, booking or partner support, email support@spoteradeals.com or open Help. Browse current offers in Explore.');
 return answers.join(' ');
}

const visits=new Map<string,{count:number;until:number}>();
export const config={maxDuration:30};
const handler=async(req:IncomingMessage & {body?:unknown},res:ServerResponse)=>{
 res.setHeader('Content-Type','application/json');res.setHeader('Cache-Control','no-store');
 const reply=(status:number,data:unknown)=>{res.statusCode=status;res.end(JSON.stringify(data))};
 res.setHeader('Allow','POST');
 if(req.method!=='POST')return reply(405,{error:'Please send a message using the chat box.'});
 if(!String(req.headers['content-type']||'').toLowerCase().startsWith('application/json'))return reply(415,{error:'JSON required.'});
 const origin=req.headers.origin;try{if(origin&&new URL(origin).host!==req.headers.host)return reply(403,{error:'Please open chat on SpoteraDeals.'})}catch{return reply(403,{error:'Please open chat on SpoteraDeals.'})}
 const ip=String(req.headers['x-vercel-forwarded-for']||req.headers['x-real-ip']||req.socket?.remoteAddress||'unknown').split(',')[0].trim();const now=Date.now();
 for(const[k,v]of visits)if(v.until<now)visits.delete(k);
 if(visits.size>=5000&&!visits.has(ip))return reply(429,{error:'Please try again later.'});let usage=visits.get(ip);if(!usage||usage.until<now){usage={count:0,until:now+60000};visits.set(ip,usage)}if(++usage.count>8)return reply(429,{error:'Please wait a minute before sending more messages.'});
 if(visits.size>5000)for(const[k,v]of visits)if(v.until<now)visits.delete(k);
 try{
  let body=req.body;if(!body){let raw='';for await(const chunk of req){raw+=chunk;if(raw.length>8000)return reply(413,{error:'Please keep your question shorter.'})}try{body=JSON.parse(raw)}catch{return reply(400,{error:'Invalid JSON.'})}}
  if(JSON.stringify(body).length>8000)return reply(413,{error:'Please keep your question shorter.'});
  const input=(body as {messages?:unknown})?.messages;if(!Array.isArray(input)||input.length<1||input.length>6)return reply(400,{error:'Please enter a question.'});
  if(input.some(m=>!m||typeof m!=='object'||!['user','assistant'].includes(m.role)||typeof m.content!=='string'||!m.content.trim()||m.content.length>(m.role==='user'?700:1500)))return reply(400,{error:'Invalid message.'});
  if(input.at(-1)?.role!=='user'||input.at(-1)?.content?.length>700)return reply(400,{error:'Please enter a question of up to 700 characters.'});
  const question=input.at(-1).content as string;
  const locale=(body as {language?:unknown})?.language;
  const messages=input.map((m:any)=>({role:m.role==='assistant'?'assistant' as const:'user' as const,content:String(m.content||'').slice(0,1500)}));
  try{
   const {text}=await generateText({
    model:'openai/gpt-5.4-mini',
    providerOptions:{gateway:{models:['openai/gpt-5-nano']}},
    system:'You are SpoteraDeals AI, a helpful UAE discovery and customer support assistant. Answer general questions as well as family outings, local attractions, dining, budgets, travel planning and how SpoteraDeals works. Respond in the language of the latest user question; be clear, friendly and concise. SpoteraDeals is for individuals, couples, friends and families. Explore is the place to find displayed deals by city and category. Customers sign in, select an offer/date and pay through the available checkout; no ticket or QR is confirmed before server-verified payment. Eligible unused paid bookings can be cancelled for refund points (100 points = AED 1); unpaid cancellations earn no points, and legal/card-network exceptions require support. Refund credit and loyalty points are separate. Never promise a specific current deal, price, opening hour, venue partnership, account balance, eligibility, payment availability or booking without verified data. You do not have live web, account or booking access. Do not request card numbers, passwords or OTPs. Do not claim to perform an action. If unsure, say so, suggest Explore, Help or support@spoteradeals.com. Do not provide unsafe advice; ask at most one useful follow-up question. Keep replies under 150 words.',
    messages,maxOutputTokens:800,maxRetries:0,abortSignal:AbortSignal.timeout(22000)
   });
   if(text.trim())return reply(200,{reply:text.slice(0,1500),mode:'ai'});
   console.warn('Spotera chat empty response');
  }catch(error){console.error('Spotera chat provider unavailable',error instanceof Error?error.name:'error')}
  return reply(200,{reply:helpReply(question,locale),mode:'help'});
 }catch(e){console.error('Spotera chat unavailable',e instanceof Error?e.name:'error');return reply(503,{error:'The AI helper is temporarily unavailable. You can still explore activities and offers.'})}
};export default handler;

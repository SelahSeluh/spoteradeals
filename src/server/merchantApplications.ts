import {randomUUID} from 'node:crypto';
export type MerchantApplication={id:string;businessName:string;contactName:string;email:string;phone:string;city:string;category:string;status:'new'|'reviewed';createdAt:string};
export const merchantCities=['Dubai','Abu Dhabi','Sharjah','Ajman','Ras Al Khaimah','Fujairah','Umm Al Quwain'];
export const merchantCategories=['Dining','Attractions','Family & play','Wellness & beauty','Sports & adventure','Other'];
const clean=(x:unknown,max:number)=>typeof x==='string'&&x.trim().length>=2&&x.trim().length<=max&&!/[\u0000-\u001f\u007f]/.test(x)?x.trim():null;
export function parseMerchantApplication(input:any){
 if(!input||typeof input!=='object'||input.website||input.consent!==true)return null;
 const businessName=clean(input.businessName,120),contactName=clean(input.contactName,100),email=clean(input.email,254)?.toLowerCase(),phone=clean(input.phone,30);
 if(!businessName||!contactName||!email||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||!phone||!/^\+?[\d ()-]{7,30}$/.test(phone)||phone.replace(/\D/g,'').length<7||!merchantCities.includes(input.city)||!merchantCategories.includes(input.category))return null;
 return {businessName,contactName,email,phone,city:String(input.city),category:String(input.category)};
}
export function submitMerchantApplication(state:{merchantApplications?:MerchantApplication[]},input:NonNullable<ReturnType<typeof parseMerchantApplication>>,now=Date.now()){
 const applications=state.merchantApplications??=[];
 const existing=applications.find(a=>a.email===input.email&&a.businessName.toLowerCase()===input.businessName.toLowerCase()&&a.status==='new');
 if(existing)return {accepted:true};
 if(applications.length>=5000)throw new Error('APPLICATION_CAPACITY');
 applications.unshift({...input,id:randomUUID(),status:'new',createdAt:new Date(now).toISOString()});
 return {accepted:true};
}

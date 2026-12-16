export type SupportRequest={name:string;email:string;subject:string;message:string};
export function parseSupportRequest(value:unknown):SupportRequest|null{
 if(!value||typeof value!=='object')return null;
 const x=value as Record<string,unknown>;
 if(x.website||typeof x.name!=='string'||typeof x.email!=='string'||typeof x.subject!=='string'||typeof x.message!=='string')return null;
 const name=x.name.trim(),email=x.email.trim(),subject=x.subject.trim(),message=x.message.trim();
 if(!name||name.length>100||email.length>254||!/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(email)||!subject||subject.length>100||/[\r\n]/.test(subject)||message.length<10||message.length>2000)return null;
 return {name,email,subject,message};
}
export async function deliverSupport(input:SupportRequest,config:{key?:string;from?:string;to?:string},request:typeof fetch=fetch){
 if(!config.key||!config.from||!config.to)throw new Error('SUPPORT_NOT_CONFIGURED');
 const response=await request('https://api.resend.com/emails',{method:'POST',headers:{Authorization:'Bearer '+config.key,'Content-Type':'application/json'},body:JSON.stringify({from:config.from,to:[config.to],reply_to:input.email,subject:'[SpoteraDeals support] '+input.subject,text:'Name: '+input.name+'\nReply email: '+input.email+'\n\n'+input.message}),signal:AbortSignal.timeout(12000)});
 if(!response.ok)throw new Error('SUPPORT_DELIVERY_FAILED');
 const result=await response.json();if(typeof result.id!=='string'||!result.id)throw new Error('SUPPORT_DELIVERY_UNCONFIRMED');
 return result.id as string;
}

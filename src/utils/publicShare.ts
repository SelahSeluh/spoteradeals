// Native assets use a localhost origin which cannot be shared with other devices.
// Public share links must always point to the official, HTTPS customer website.
export const PUBLIC_SHARE_ORIGIN='https://spoteradeals.com';
export function publicDealLink(id:string){return PUBLIC_SHARE_ORIGIN+'/deal/'+encodeURIComponent(id);}

export async function copyPublicText(text:string):Promise<void>{
 if(navigator.clipboard?.writeText){
  try{await navigator.clipboard.writeText(text);return;}catch{/* Try local legacy clipboard on older engines. */}
 }
 const active=document.activeElement instanceof HTMLElement?document.activeElement:null;
 const input=document.createElement('textarea');
 input.value=text;input.setAttribute('readonly','');
 input.style.cssText='position:fixed;left:0;top:0;opacity:0;pointer-events:none;font-size:16px;';
 document.body.appendChild(input);
 try{
  input.focus();input.select();input.setSelectionRange(0,text.length);
  if(!document.execCommand('copy'))throw Error('Clipboard unavailable');
 }finally{input.remove();active?.focus({preventScroll:true});}
}

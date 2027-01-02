/* No API requests, browser storage, external scripts or automatic redemption. */
(function(){
 var code=window.location.hash.slice(1);
 if(!/^SP-[A-Za-z0-9_-]{24}$/.test(code))return;
 var reference=document.getElementById('reference');
 var feedback=document.getElementById('feedback');
 reference.textContent=code;
 document.getElementById('invalid').hidden=true;
 document.getElementById('ticket').hidden=false;
 // Remove the voucher from the address bar and browser's current history entry where supported.
 try{window.history.replaceState(null,'',window.location.pathname);}catch(e){}
 function selectReference(){
  try{var range=document.createRange();range.selectNodeContents(reference);var selection=window.getSelection();selection.removeAllRanges();selection.addRange(range);}catch(e){}
  feedback.textContent='Select and copy the booking reference above.';
 }
 document.getElementById('copy').onclick=function(){
  if(navigator.clipboard&&typeof navigator.clipboard.writeText==='function'){
   try{navigator.clipboard.writeText(code).then(function(){feedback.textContent='Booking reference copied.';},selectReference);return;}catch(e){}
  }
  selectReference();
 };
})();

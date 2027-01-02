/* Native-only, ES5 startup guard. No cookies, network requests or third-party scripts. */
(function(){
  var css=window.CSS;
  var supported=false;
  try{
    supported=!!(css&&typeof css.supports==='function'&&
      css.supports('color','color-mix(in srgb, black, white)')&&
      typeof window.AbortController==='function');
  }catch(error){supported=false;}
  if(!supported){
    // Redirect before the app's modern module graph can be executed.
    window.location.replace('/native-compatibility.html');
  }
})();
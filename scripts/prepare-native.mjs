// Apply brand and platform configuration to the generated Capacitor projects.
// There are no production website changes. Run after cap add/sync.
import {existsSync,readFileSync,readdirSync,writeFileSync,renameSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {execFileSync} from 'node:child_process';
const logo=resolve('public/spoteradeals-logo.png');
const mode=process.argv[2];
if(!existsSync(logo))throw Error('Approved Spotera logo not found');
const list=(dir)=>readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?list(join(dir,e.name)):[join(dir,e.name)]);
const replace=(file,fn)=>writeFileSync(file,fn(readFileSync(file,'utf8')));
function nativePreflight(dir){
 const html=join(dir,'index.html');
 if(!existsSync(join(dir,'native-compatibility.html'))||!existsSync(join(dir,'native-webview-preflight.js')))throw Error('Missing offline native compatibility assets');
 replace(html,s=>{
   if(s.includes('src="/native-webview-preflight.js"'))return s;
   if(!/<head\b[^>]*>/i.test(s))throw Error('Native HTML head missing');
   return s.replace(/<head\b[^>]*>/i,head=>head+'\n<script src="/native-webview-preflight.js"></script>');
 });
 console.log('Native startup compatibility guard installed:',dir);
}
function android(){
 const root='android/app/src/main';
 nativePreflight(join(root,'assets','public'));
 replace('android/variables.gradle',s=>{
   for(const name of ['compileSdkVersion','targetSdkVersion']){
     if(!new RegExp(name+'\\s*=\\s*\\d+').test(s))throw Error('Missing '+name);
     s=s.replace(new RegExp(name+'\\s*=\\s*\\d+'),name+' = 36');
   }
   return s;
 });
 replace(join(root,'AndroidManifest.xml'),s=>{
   s=s.replace(/android:allowBackup="true"/g,'android:allowBackup="false"');
   const entries=[
    ['android.permission.ACCESS_COARSE_LOCATION','<uses-permission android:name="android.permission.ACCESS_COARSE_LOCATION" />'],
    ['android.permission.ACCESS_FINE_LOCATION','<uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />'],
    ['android.permission.CAMERA','<uses-permission android:name="android.permission.CAMERA" />'],
    ['android.hardware.camera','<uses-feature android:name="android.hardware.camera" android:required="false" />']
   ];
   const additions=entries.filter(([name])=>!s.includes('"'+name+'"')).map(([,xml])=>xml).join('\n    ');
   return s.replace('</manifest>','    '+additions+'\n</manifest>');
 });
 const res=join(root,'res');
 let count=0;
 for(const file of list(res)){
   if(!/\/(ic_launcher(?:_round|_foreground)?|splash)\.png$/.test(file))continue;
   const source=readFileSync(file),w=source.readUInt32BE(16),h=source.readUInt32BE(20);
   const splash=file.endsWith('/splash.png'),foreground=file.endsWith('/ic_launcher_foreground.png');
   const size=Math.round(Math.min(w,h)*(splash?.28:foreground?.6:.88));
   const tmp=file+'.tmp.png';
   const imageTool=process.platform==='linux'&&!existsSync('/usr/bin/magick')?'convert':'magick';
   execFileSync(imageTool,[logo,'-background','white','-alpha','remove','-alpha','off','-resize',size+'x'+size,'-gravity','center','-extent',w+'x'+h,'PNG32:'+tmp]);
   renameSync(tmp,file);count++;
 }
 if(count===0)throw Error('No Android icon assets found');
 const adaptive=join(res,'mipmap-anydpi-v26');
 if(existsSync(adaptive)){
   writeFileSync(join(res,'values','spotera_brand.xml'),'<?xml version="1.0" encoding="utf-8"?>\n<resources><color name="spotera_icon_background">#FFFFFF</color></resources>\n');
   const xml='<?xml version="1.0" encoding="utf-8"?>\n<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android"><background android:drawable="@color/spotera_icon_background"/><foreground android:drawable="@mipmap/ic_launcher_foreground"/></adaptive-icon>\n';
   for(const file of ['ic_launcher.xml','ic_launcher_round.xml'])writeFileSync(join(adaptive,file),xml);
 }
 console.log('Spotera branded Android assets:',count,'; target SDK 36');
}
function ios(){
 const dir='ios/App/App';
 nativePreflight(join(dir,'public'));
 const assets=join(dir,'Assets.xcassets','AppIcon.appiconset');
 let count=0;
 for(const file of list(assets)){
   if(!file.endsWith('.png'))continue;
   const old=readFileSync(file),w=old.readUInt32BE(16),h=old.readUInt32BE(20);
   execFileSync('sips',['-z',String(h),String(w),logo,'--out',file],{stdio:'ignore'});count++;
 }
 if(count===0)throw Error('No iOS app icon found');
 const plist=join(dir,'Info.plist');
 for(const [key,value] of Object.entries({
   NSLocationWhenInUseUsageDescription:'SpoteraDeals uses your location to find nearby offers when you choose to share it.',
   NSCameraUsageDescription:'SpoteraDeals uses your camera to scan booking QR codes when you choose to scan.',
   NSPhotoLibraryUsageDescription:'SpoteraDeals lets you select a photo for your profile or business listing.'
 })){
   try{execFileSync('/usr/libexec/PlistBuddy',['-c','Set :'+key+' '+value,plist],{stdio:'ignore'});}
   catch{execFileSync('/usr/libexec/PlistBuddy',['-c','Add :'+key+' string '+value,plist],{stdio:'ignore'});}
 }
 console.log('Spotera branded iOS icons:',count);
}
if(mode==='android')android();
else if(mode==='ios')ios();
else if(mode==='projects'){
 if(existsSync('android/variables.gradle'))android();
 if(existsSync('ios/App/App/Info.plist'))ios();
}else throw Error('Expected android, ios or projects');

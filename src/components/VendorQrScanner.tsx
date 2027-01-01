import React, {useEffect,useId,useRef,useState} from 'react';
import {AlertCircle,Camera,CameraOff,CheckCircle2,ImagePlus,QrCode,RefreshCw,Search,ShieldCheck,User,X,XCircle} from 'lucide-react';
import {LocaleText} from './LocaleText';
import {useApp} from '../context/AppContext';
import {decodeVoucherFrame,decodeVoucherPhoto,normalizeVoucherCode} from '../utils/qrCompatibility';

interface VendorQrScannerProps {
  businessName?:string; title?:string; subtitle?:string;
  onRedeemedSuccess?:()=>void; onClose?:()=>void;
}
type ScanResult={success:boolean;type?:'booking'|'coupon';title?:string;customerName?:string;code?:string;message:string};
type Facing='environment'|'user';

export const VendorQrScanner:React.FC<VendorQrScannerProps>=({
  businessName='Spotera Partner Venue',title='Scan QR Code or Enter Voucher',subtitle,onRedeemedSuccess,onClose
})=>{
  const {isAdminAuthenticated,isPartnerAuthenticated,redeemCode}=useApp();
  const authorized=isAdminAuthenticated||isPartnerAuthenticated;
  const inputId=useId();
  const [inputCode,setInputCode]=useState('');
  const [cameraActive,setCameraActive]=useState(false);
  const [cameraStarting,setCameraStarting]=useState(false);
  const [busy,setBusy]=useState(false);
  const [photoBusy,setPhotoBusy]=useState(false);
  const [cameraError,setCameraError]=useState('');
  const [scanResult,setScanResult]=useState<ScanResult|null>(null);
  const [facing,setFacing]=useState<Facing>('environment');
  const videoRef=useRef<HTMLVideoElement>(null);
  const canvasRef=useRef<HTMLCanvasElement>(null);
  const fileRef=useRef<HTMLInputElement>(null);
  const streamRef=useRef<MediaStream|null>(null);
  const frameRef=useRef<number|null>(null);
  const generation=useRef(0);
  const mounted=useRef(true);
  const gate=useRef(false);
  const cameraOpening=useRef(false);

  // Stopping invalidates even an unresolved permission prompt. A late stream is
  // immediately closed rather than continuing to use the camera off screen.
  const releaseMedia=()=>{
    generation.current++;
    cameraOpening.current=false;
    if(frameRef.current!==null){cancelAnimationFrame(frameRef.current);frameRef.current=null;}
    streamRef.current?.getTracks().forEach(track=>track.stop());
    streamRef.current=null;
    if(videoRef.current)videoRef.current.srcObject=null;
  };
  const stopCamera=()=>{
    releaseMedia();
    if(mounted.current){setCameraActive(false);setCameraStarting(false);}
  };

  useEffect(()=>{
    mounted.current=true;
    const visibility=()=>{if(document.visibilityState==='hidden')stopCamera()};
    const hide=()=>stopCamera();
    document.addEventListener('visibilitychange',visibility);
    window.addEventListener('pagehide',hide);
    return ()=>{
      mounted.current=false;
      releaseMedia();
      document.removeEventListener('visibilitychange',visibility);
      window.removeEventListener('pagehide',hide);
    };
  },[]);
  useEffect(()=>{if(!authorized)stopCamera()},[authorized]);

  const verify=async(raw:string)=>{
    const code=normalizeVoucherCode(raw);
    if(!authorized||gate.current)return;
    if(!code){setCameraError('Enter the complete booking reference, then try again.');return;}
    gate.current=true;setBusy(true);stopCamera();setCameraError('');setScanResult(null);
    // Pause after ONE decoded code. A stationary QR must never repeatedly redeem.
    try{
      const result=await redeemCode(code,businessName);
      if(!mounted.current)return;
      setScanResult(result);
      if(result.success){setInputCode('');try{onRedeemedSuccess?.()}catch{/* redemption is already confirmed */}}
      else setInputCode(code);
    }catch{
      if(mounted.current){setInputCode(code);setScanResult({success:false,message:'Redemption could not be confirmed. Check the booking status before trying again.'});}
    }finally{gate.current=false;if(mounted.current)setBusy(false);}
  };

  const startCamera=async(mode:Facing=facing)=>{
    if(!authorized||gate.current||cameraOpening.current)return;
    stopCamera();
    setFacing(mode);setCameraError('');setScanResult(null);
    if(!navigator.mediaDevices?.getUserMedia){
      setCameraError('Live camera access is unavailable. Choose a QR photo or enter the booking reference manually.');
      return;
    }
    cameraOpening.current=true;setCameraStarting(true);
    const token=generation.current;
    const stale=()=>!mounted.current||generation.current!==token;
    try{
      let stream:MediaStream;
      try{
        stream=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:mode},width:{ideal:1280},height:{ideal:720}}});
      }catch(error){
        if(stale())return;
        const name=(error as {name?:string})?.name;
        // Single-camera devices and embedded browsers may reject facing constraints.
        if(!['OverconstrainedError','ConstraintNotSatisfiedError','NotFoundError','DevicesNotFoundError','TypeError'].includes(name||''))throw error;
        stream=await navigator.mediaDevices.getUserMedia({audio:false,video:true});
      }
      if(stale()){stream.getTracks().forEach(track=>track.stop());return;}
      streamRef.current=stream;
      const video=videoRef.current;
      if(!video)throw new Error('Camera preview unavailable');
      video.srcObject=stream;video.muted=true;video.playsInline=true;video.setAttribute('playsinline','');
      await video.play();
      if(stale())return;
      if(document.visibilityState==='hidden'){stopCamera();return;}
      for(const track of stream.getVideoTracks())track.addEventListener('ended',()=>{if(!stale()){stopCamera();setCameraError('Camera disconnected. Start it again or choose a QR photo.');}},{once:true});
      setCameraActive(true);
    }catch(error){
      if(stale())return;
      stopCamera();
      const name=(error as {name?:string})?.name;
      setCameraError(['NotAllowedError','PermissionDeniedError','SecurityError'].includes(name||'')?'Camera permission denied. Allow camera access in device settings, or choose a QR photo or manual entry.':'Camera unavailable. Try the other camera, choose a QR photo, or enter the booking reference.');
    }finally{if(!stale()){cameraOpening.current=false;setCameraStarting(false);}}
  };

  useEffect(()=>{
    if(!cameraActive||!authorized)return;
    let running=true,last=0;
    const scan=(now:number)=>{
      if(!running||!streamRef.current)return;
      const video=videoRef.current,canvas=canvasRef.current;
      if(video&&video.getClientRects().length===0){stopCamera();return;}
      // Decode at most five frames per second; old and low-memory phones stay responsive.
      if(now-last>=200&&video&&canvas&&video.readyState>=2&&!gate.current){
        last=now;
        try{
          const found=decodeVoucherFrame(canvas,video,video.videoWidth,video.videoHeight,1100);
          if(found){void verify(found);return;}
        }catch{stopCamera();setCameraError('Unable to read this camera feed. Choose a QR photo or enter the reference.');return;}
      }
      frameRef.current=requestAnimationFrame(scan);
    };
    frameRef.current=requestAnimationFrame(scan);
    return ()=>{running=false;if(frameRef.current!==null){cancelAnimationFrame(frameRef.current);frameRef.current=null;}};
  },[cameraActive,authorized]);

  const readPhoto=async(event:React.ChangeEvent<HTMLInputElement>)=>{
    const file=event.target.files?.[0];event.target.value='';
    if(!file||!authorized||gate.current)return;
    gate.current=true;setPhotoBusy(true);stopCamera();setScanResult(null);setCameraError('');
    try{
      const code=await decodeVoucherPhoto(file);
      if(!mounted.current)return;
      if(code){setInputCode(code);setCameraError('QR read successfully. Check the reference and tap Verify Code.');}
      else setCameraError('No readable QR was found. Use a clear close-up or enter the reference manually.');
    }catch(error){if(mounted.current)setCameraError(error instanceof Error?error.message:'Unable to read the photo. Enter the code manually.');}
    finally{gate.current=false;if(mounted.current)setPhotoBusy(false);}
  };
  if(!authorized)return <p><LocaleText value="Only signed-in administrators and businesses can scan vouchers."/></p>;
  const disabled=busy||photoBusy;
  return <section data-testid="vendor-qr-scanner" className="bg-white rounded-3xl border border-slate-200 shadow-xl overflow-hidden min-w-0">
    <div className="bg-gradient-to-r from-[#1D6FE0] to-[#2563EB] text-white p-4 sm:p-6 flex flex-col gap-3">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 space-y-1">
          <div className="flex items-center gap-2"><QrCode className="w-5 h-5 shrink-0"/><span className="text-xs font-bold"><LocaleText value="Spotera QR Scanner"/></span></div>
          <h2 className="text-lg sm:text-xl font-black">{title}</h2>
          <p className="text-xs text-white break-words">{subtitle||`Validating for ${businessName}`}</p>
        </div>
        {onClose&&<button type="button" onClick={()=>{stopCamera();onClose()}} aria-label="Close QR Scanner" className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl bg-white/20 hover:bg-white/30"><X className="w-5 h-5"/></button>}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" disabled={disabled} onClick={()=>cameraActive||cameraStarting?stopCamera():void startCamera()} className="min-h-[44px] px-3 rounded-xl text-sm font-bold flex items-center gap-2 bg-white text-[#164A92] disabled:opacity-50">
          {cameraActive||cameraStarting?<CameraOff className="w-4 h-4"/>:<Camera className="w-4 h-4"/>}
          <LocaleText value={cameraStarting?'Cancel camera':cameraActive?'Turn Off Camera':'Launch Camera'}/>
        </button>
        <button type="button" disabled={disabled||cameraStarting} onClick={()=>void startCamera(facing==='environment'?'user':'environment')} className="min-h-[44px] px-3 rounded-xl text-sm font-bold flex items-center gap-2 bg-white text-[#164A92] disabled:opacity-50"><RefreshCw className="w-4 h-4"/><LocaleText value="Switch camera"/></button>
        <button type="button" disabled={disabled} onClick={()=>fileRef.current?.click()} className="min-h-[44px] px-3 rounded-xl text-sm font-bold flex items-center gap-2 bg-white text-[#164A92] disabled:opacity-50"><ImagePlus className="w-4 h-4"/><LocaleText value={photoBusy?'Reading photo…':'Read QR photo'}/></button>
        <input ref={fileRef} type="file" accept="image/*" aria-label="Choose QR photo" className="hidden" onChange={readPhoto}/>
      </div>
    </div>
    <div className="p-3 sm:p-6 space-y-4 min-w-0">
      {cameraError&&<div role="status" className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-amber-950 text-sm flex gap-2"><AlertCircle className="w-5 h-5 shrink-0"/><p className="break-words">{cameraError}</p></div>}
      <div hidden={!cameraActive&&!cameraStarting}>
        <div className="relative bg-slate-950 rounded-2xl overflow-hidden p-2 text-white max-w-md mx-auto">
          <div className="relative">
            <video ref={videoRef} className="w-full aspect-[4/3] max-h-[300px] object-contain rounded-xl" autoPlay muted playsInline/>
            <canvas ref={canvasRef} className="hidden"/>
            <div aria-hidden="true" className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="w-1/2 max-w-[176px] aspect-square border-2 border-white rounded-xl shadow-[0_0_0_1px_#1D6FE0]"/>
            </div>
          </div>
          <p role="status" className="p-2 text-center text-xs font-bold text-white"><LocaleText value={cameraStarting?'Opening camera…':'Hold the customer QR inside the square. Scanning stops after one code.'}/></p>
        </div>
      </div>
      <form onSubmit={event=>{event.preventDefault();void verify(inputCode)}} className="space-y-2">
        <label htmlFor={inputId} className="font-bold text-sm text-slate-800 block"><LocaleText value="Manual Booking Ref Code or Voucher Number"/></label>
        <div className="flex flex-col sm:flex-row gap-2">
          <div className="relative flex-1 min-w-0">
            <Search aria-hidden="true" className="w-4 h-4 text-slate-500 absolute left-3 top-4 pointer-events-none"/>
            <input id={inputId} dir="ltr" type="text" inputMode="text" autoComplete="off" autoCapitalize="none" spellCheck={false} maxLength={256} placeholder="Enter the full reference" disabled={disabled} value={inputCode} onChange={event=>setInputCode(event.target.value)} className="w-full min-w-0 min-h-[48px] rounded-xl bg-slate-50 border border-slate-300 pl-9 pr-3 font-mono text-sm text-slate-900 focus:ring-2 focus:ring-blue-600"/>
          </div>
          <button type="submit" disabled={disabled||!normalizeVoucherCode(inputCode)} className="min-h-[48px] px-4 shrink-0 rounded-xl bg-[#1557B0] text-white font-bold text-sm flex items-center justify-center gap-2 disabled:opacity-50"><ShieldCheck className="w-4 h-4"/><LocaleText value={busy?'Verifying…':'Verify Code'}/></button>
        </div>
      </form>
      {scanResult&&<div role="status" data-testid="voucher-result" className={`p-4 rounded-xl border text-sm ${scanResult.success?'bg-emerald-50 border-emerald-300 text-emerald-950':'bg-rose-50 border-rose-300 text-rose-950'}`}>
        <div className="flex items-start gap-2">
          {scanResult.success?<CheckCircle2 className="w-6 h-6 shrink-0"/>:<XCircle className="w-6 h-6 shrink-0"/>}
          <div className="min-w-0 space-y-2">
            <p className="font-black"><LocaleText value={scanResult.success?'VALID & VERIFIED':'VERIFICATION NOTICE'}/></p>
            <p className="break-words">{scanResult.message}</p>
            {scanResult.customerName&&<p className="font-semibold break-words"><User className="inline w-4 h-4"/> {scanResult.customerName}</p>}
            {scanResult.code&&<p dir="ltr" className="font-mono break-all">{scanResult.code}</p>}
          </div>
        </div>
      </div>}
      <p className="text-xs text-slate-600"><LocaleText value="Live camera, QR photo or exact reference. Codes are validated by Spotera and can be redeemed only once."/></p>
    </div>
  </section>;
};

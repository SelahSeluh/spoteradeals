import {readAuthStatus} from '../services/authStatus';
import {customerText} from '../lib/customerLocale';
import {PublicIntro} from '../components/PublicIntro';
import {LanguagePicker,MapArtwork,useDesignText} from '../components/DesignPrimitives';
import React, { useState } from 'react';
import {
  Mail,
  Lock,
  User,
  ArrowRight,
  Eye,
  EyeOff,
  ShieldCheck,
  Ticket,
  Users,
  Compass,
  ChevronDown,
  ChevronUp,
  Globe,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useToast } from '../context/ToastContext';
import { SpoteraLogo } from '../components/SpoteraLogo';

import { authService } from '../services/authService';
import { safeSessionStorage } from '../utils/storage';
import { PaperWordmark } from '../components/Navbar';
import { ExpeditionSkyline } from '../components/ExpeditionScenery';
import { Language } from '../types';
import {accountAuthDestination} from '../utils/accountAccess';

export const AuthPage: React.FC = () => {
  const {
    handleAuthSuccess,
    continueAsGuest,
    setActiveView,
    authModalReason,
    hasEnteredApp,
    activeView,
    previousView,
    selectedDealId,
    deals,
    language,
    setLanguage,
    isRtl,
    adminLoginWithCreds,
    t,
  } = useApp();
  const { showToast } = useToast();
  const d=useDesignText();
  const [consent,setConsent]=useState(false);

  const fromProfile = activeView==='profile' || (activeView==='auth' && window.location.hash==='#profile');
  const fromAccount = activeView==='auth' ? accountAuthDestination(authModalReason) : undefined;
  const targetDeal = !fromProfile && !fromAccount && selectedDealId ? deals.find((d) => d.id === selectedDealId) : null;

  const [activeTab, setActiveTab] = useState<'register' | 'login'>('login');
  const [showEmailForm,setShowEmailForm]=useState(()=>Boolean(new URLSearchParams(window.location.search).get('reset_token')));
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [resetMode,setResetMode]=useState(false);
  const [resetToken,setResetToken]=useState(()=>new URLSearchParams(window.location.search).get('reset_token')||'');
  const [resetPassword,setResetPassword]=useState('');

  const navigateToDestination = () => {
    if (fromProfile) { setActiveView('profile'); return; }
    if (fromAccount) { setActiveView(fromAccount); return; }
    if (selectedDealId) {
      setActiveView('deal-detail');
    } else {
      const target = (activeView && !['auth','admin','partners'].includes(activeView)) ? activeView : 'home';
      setActiveView(target);
    }
  };

  const [providers,setProviders]=useState<string[]>([]);
  React.useEffect(()=>{
    if(new URLSearchParams(location.search).has('social_error'))setErrorMsg('Sign-in failed. Use your original sign-in method or create an account.');
    void readAuthStatus().then(data=>{
      if(Array.isArray(data.providers))setProviders(['google','apple'].filter(p=>data.providers?.includes(p)));
    }).catch(()=>{});
  },[]);
  async function signIn(provider:string){
    if(activeTab==='register'&&!consent){setErrorMsg(d('consent'));return}
    setIsSubmitting(true);
    try{
      const response=await fetch('/api/auth/social/start',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({provider,register:activeTab==='register',consent})});
      const data=await response.json();
      if(!response.ok||!/^https:\/\/[a-z0-9-]+\.supabase\.co\/auth\/v1\/authorize\?/.test(data.url))throw new Error();
      location.assign(data.url);
    }catch{setErrorMsg('Sign-in unavailable. Please try email.');setIsSubmitting(false)}
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail) {
      setErrorMsg('Please enter your email address.');
      return;
    }

    if (!password || password.length < (activeTab==='register'?12:1)) {
      setErrorMsg(activeTab==='register'?d('passwordRule'):t('enterPassword'));
      return;
    }

    setIsSubmitting(true);

    if(activeTab==='register'&&!consent){setErrorMsg(d('consent'));setIsSubmitting(false);return;}
    if (activeTab === 'register') {
      const res = await authService.signUpWithEmail({
        email: cleanEmail.includes('@') ? cleanEmail : `${cleanEmail}@spotera.ae`,
        password,
        name: fullName.trim() || cleanEmail.split('@')[0],
        phone: '',
      });

      setIsSubmitting(false);

      if (res.success && res.user) {
        handleAuthSuccess(res.user, res.token);
        showToast.success(`Welcome to SpoteraDeals, ${res.user.name}!`);
        if(fromAccount&&!fromProfile)setActiveView(fromAccount);
        else setActiveView(fromProfile ? 'profile' : selectedDealId ? 'deal-detail' : 'home');
      } else {
        setErrorMsg(res.message || 'Registration failed.');
        showToast.error(res.message || 'Registration failed.');
      }
    } else {
      const res = await authService.signInWithEmail(
        cleanEmail.includes('@') ? cleanEmail : `${cleanEmail}@spotera.ae`,
        password
      );

      setIsSubmitting(false);

      if (res.success && res.user) {
        handleAuthSuccess(res.user, res.token);
        if(res.user.role==='PARTNER'){setActiveView('partners');return;}
        if (res.user.role === 'ADMIN') {
          showToast.success('Admin authentication verified.');
          setActiveView('admin');
        } else {
          showToast.success(`Welcome back, ${res.user.name || 'Member'}!`);
          if(fromAccount&&!fromProfile)setActiveView(fromAccount);
        else setActiveView(fromProfile ? 'profile' : selectedDealId ? 'deal-detail' : 'home');
        }
      } else {
        setErrorMsg(res.message || 'Invalid email or password.');
        showToast.error(res.message || 'Invalid credentials.');
      }
    }
  };

  const handlePasswordRecovery = async (e:React.FormEvent) => {
    e.preventDefault();setIsSubmitting(true);setErrorMsg(null);
    try{
      const endpoint=resetToken?'/api/auth/reset-password':'/api/auth/forgot-password';
      const payload=resetToken?{token:resetToken,password:resetPassword}:{email:email.trim().toLowerCase()};
      const response=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});
      const contentType=response.headers.get('content-type')||'';
      const result=contentType.includes('application/json')?await response.json().catch(()=>({})):{};
      if(!response.ok)throw new Error(result.message|| (response.status===503?'Password recovery is not available yet. Email delivery must be configured by the site administrator.':'The password reset service could not respond. Please try again later.'));
      if(!contentType.includes('application/json'))throw new Error('The password reset service returned an unexpected response. Please try again later.');
      showToast.success(result.message||'Request received.');
      if(resetToken){setResetToken('');setResetMode(false);setActiveTab('login');window.history.replaceState(null,'',window.location.pathname+'#auth')}
      else setErrorMsg(result.message||'If your email is registered, check your inbox.');
    }catch(error){setErrorMsg(error instanceof Error?error.message:'Please try again.')}
    finally{setIsSubmitting(false)}
  };
  const handleGuest = () => {
    safeSessionStorage.setItem("paper_guest_entered", "true");
    continueAsGuest();
    if(fromProfile)setActiveView(['home','explore','requests','search','categories'].includes(previousView)?previousView:'home');
    else if(fromAccount)setActiveView('explore');
    else navigateToDestination();

  };

  return <div className="fn-auth pp-auth"><style>{`
.pp-auth{min-height:100svh;width:100%;background:#f5f9ff;display:flex;justify-content:center;align-items:flex-start;padding:0 16px 30px;color:#252b34}
.pp-auth .fn-auth-main{width:min(100%,500px);margin:auto;position:relative;background:#ffffff;box-shadow:0 12px 55px #20374d12;overflow:hidden}
.pp-auth .fn-auth-toolbar{position:absolute;right:14px;top:12px;z-index:3}.pp-auth .fn-auth-toolbar>button{display:none}
.pp-auth .sd-auth-hero{position:relative;height:clamp(225px,32svh,315px);overflow:hidden;background:linear-gradient(180deg,#c7e9ff 0%,#e7f4ff 62%,#f5f9ff 100%)}
.pp-auth .sd-auth-brand{position:absolute;top:25px;left:0;right:0;z-index:2;text-align:center}
.pp-auth .sd-auth-brand img{width:38px;height:38px;display:block;margin:0 auto 5px}
.pp-auth .sd-auth-brand strong{font-size:clamp(25px,6vw,33px);letter-spacing:-1.4px;color:#164d91;font-weight:900}.pp-auth .sd-auth-brand strong span{color:#f4770b}
.pp-auth .sd-auth-brand p{font-size:13px;font-weight:650;color:#1a4777;margin:3px 0}
.pp-auth .sd-auth-scene{position:absolute;bottom:0;width:100%;height:60%;overflow:hidden}
.pp-auth .sd-auth-skyline{position:absolute;bottom:42%;right:2%;width:63%;height:38%;background:repeating-linear-gradient(90deg,transparent 0 12px,#75c7e8 12px 23px,transparent 23px 29px,#52b4db 29px 38px);clip-path:polygon(0 75%,10% 75%,10% 45%,15% 45%,15% 60%,23% 60%,23% 25%,29% 25%,29% 54%,38% 54%,38% 12%,44% 12%,44% 52%,54% 52%,54% 0,59% 0,59% 48%,68% 48%,68% 18%,74% 18%,74% 56%,82% 56%,82% 28%,90% 28%,90% 58%,100% 58%,100% 100%,0 100%);opacity:.75}
.pp-auth .sd-auth-sea{position:absolute;bottom:0;width:100%;height:57%;background:linear-gradient(180deg,#34b8e9,#00a4d7 75%,#21a5ce)}
.pp-auth .sd-auth-sea:before{content:"";position:absolute;inset:10% 0;background:repeating-linear-gradient(175deg,transparent 0 15px,#ffffff50 16px 18px,transparent 19px 34px)}
.pp-auth .sd-auth-shore{position:absolute;bottom:-34%;right:-20%;height:88%;width:87%;background:#f3e4ca;border:9px solid #fdf9ef;border-radius:65% 0 0 0;transform:rotate(-13deg);box-shadow:-5px -6px 0 #82d7df}
.pp-auth .sd-auth-road{position:absolute;bottom:4%;right:-4%;height:26%;width:72%;border-top:8px solid #f68a1c;border-radius:65% 0 0 0;transform:rotate(-10deg)}
.pp-auth .sd-auth-wheel{position:absolute;bottom:17%;left:55%;height:66px;width:66px;border:3px solid #2b7ca5;border-radius:50%;background:repeating-conic-gradient(#2b7ca5 0 3deg,transparent 3deg 45deg);box-shadow:0 0 0 5px #ffffff85}.pp-auth .sd-auth-wheel:after{content:"";position:absolute;inset:27px;background:#f7ad40;border-radius:50%}
.pp-auth .sd-auth-sail{position:absolute;bottom:44%;left:29%;height:82px;width:48px;background:#fff;border-left:3px solid #217ba3;clip-path:polygon(10% 0,95% 95%,10% 95%);filter:drop-shadow(0 1px 2px #235c7b)}
.pp-auth .sd-auth-sail:after{content:"";position:absolute;bottom:0;left:0;width:100%;height:10px;background:#f47b13}
.pp-auth .sd-auth-form{padding:16px clamp(19px,5vw,30px) 20px}
.pp-auth .sd-auth-tabs{display:grid;grid-template-columns:1fr 1fr;padding:4px;background:#e9f0f9;border-radius:22px;gap:3px}
.pp-auth .sd-auth-tabs button{border:0;border-radius:18px;padding:10px 4px;background:transparent;color:#4f4b48;font-weight:650;font-size:14px;cursor:pointer}
.pp-auth .sd-auth-tabs button[aria-selected=true]{background:#f7fbff;color:#222;box-shadow:0 2px 6px #2e2b2721}
.pp-auth .sd-auth-heading{text-align:center;margin:16px 0 17px}.pp-auth .sd-auth-heading h1{font-size:19px;margin:0 0 4px;font-weight:750;color:#292929}.pp-auth .sd-auth-heading p{font-size:13px;margin:0;color:#5c5955}
.pp-auth .sd-auth-fields{display:grid;gap:12px}.pp-auth .sd-auth-fields label{display:grid;gap:5px;font-size:12px;font-weight:650;color:#2d2c2b}
.pp-auth .sd-auth-fields input:not([type=checkbox]){width:100%;height:43px;border:1px solid #ceddee;border-radius:9px;padding:0 12px;background:#fff;font-size:14px;min-width:0}
.pp-auth .sd-auth-fields input:focus-visible{outline:2px solid #227db1;outline-offset:1px}
.pp-auth .fn-password{display:flex;position:relative}.pp-auth .fn-password input{padding-right:42px!important}.pp-auth .fn-password button{position:absolute;right:7px;top:5px;background:transparent;border:0;height:34px;width:34px;color:#6b6b6b}
.pp-auth .sd-auth-forgot{display:block;text-align:end;border:0;background:none;color:#174b80;font-size:14px;margin:0;min-height:44px;padding:4px;cursor:pointer}
.pp-auth .sd-auth-submit{width:100%;min-height:46px;border:0;border-radius:20px;background:#ff890f;color:#112846;font-weight:750;font-size:14px;cursor:pointer;margin-top:8px}
.pp-auth .sd-auth-submit:disabled{opacity:.6;cursor:wait}
.pp-auth .sd-auth-divider{display:flex;align-items:center;gap:12px;color:#6d6762;font-size:12px;margin:13px 0}.pp-auth .sd-auth-divider:before,.pp-auth .sd-auth-divider:after{content:"";height:1px;background:#dce7f3;flex:1}
.pp-auth .sd-auth-providers{display:grid;gap:8px}.pp-auth .sd-auth-providers>button,.pp-auth .sd-auth-providers>div button{width:100%;height:39px;border-radius:22px;border:1px solid #ceddee;background:#fff;color:#202020;font-size:13px;font-weight:650;display:flex;align-items:center;justify-content:center;gap:9px}
.pp-auth .sd-auth-providers button:disabled{opacity:.52;cursor:not-allowed}
.pp-auth .sd-auth-guest{display:block;margin:14px auto 0;background:transparent;border:0;color:#202020;font-weight:700;font-size:13px;cursor:pointer}
.pp-auth .sd-auth-legal{text-align:center;font-size:10px;color:#79736d;margin-top:14px}.pp-auth .sd-auth-legal button{border:0;background:transparent;color:inherit;text-decoration:underline;padding:0 2px}
.pp-auth .fn-error{font-size:12px;margin:8px 0;color:#b52b25}.pp-auth .fn-notice{font-size:12px}
.pp-auth .sd-auth-recovery{display:grid;gap:12px}.pp-auth .sd-auth-recovery label{font-size:13px}
.pp-auth .sd-auth-back{border:0;background:transparent;color:#17678b;font-weight:700;padding:8px;cursor:pointer}
.pp-auth .fn-consent{display:flex!important;align-items:flex-start;gap:8px!important;font-size:11px!important;font-weight:400!important}.pp-auth .fn-consent input{margin-top:2px}
@media(min-width:650px){.pp-auth{padding:30px 16px}.pp-auth .fn-auth-main{border-radius:26px}.pp-auth .sd-auth-hero{height:295px}}
@media(max-height:750px) and (max-width:650px){.pp-auth .sd-auth-hero{height:195px}.pp-auth .sd-auth-brand{top:10px}.pp-auth .sd-auth-form{padding-top:10px}.pp-auth .sd-auth-heading{margin:10px 0}.pp-auth .sd-auth-fields{gap:8px}}
@media(prefers-reduced-motion:reduce){.pp-auth *{scroll-behavior:auto}}

/* Use the actual selected reference artwork, not a CSS recreation. */
.pp-auth .sd-auth-hero{height:auto!important;aspect-ratio:477/510;background:#f5f9ff!important;overflow:hidden}
.pp-auth .sd-auth-original-art{display:block;width:100%;height:100%;object-fit:fill}
.pp-auth .sd-auth-form{padding-top:12px}
.pp-auth .sd-auth-heading{margin:12px 0 14px}
.pp-auth .sd-auth-fields{gap:10px}
@media(max-width:650px){.pp-auth{padding:0!important}.pp-auth .fn-auth-main{width:100%;box-shadow:none}.pp-auth .sd-auth-hero{height:auto!important;aspect-ratio:477/510}.pp-auth .sd-auth-form{padding:12px 16px 20px}}
@media(max-height:760px) and (max-width:650px){.pp-auth .sd-auth-hero{height:auto!important;aspect-ratio:477/510}.pp-auth .sd-auth-heading{margin:10px 0}.pp-auth .sd-auth-form{padding-top:10px}}

/* Keep artwork at native 2x density and forms readable on all screens. */
.pp-auth .fn-auth-main{width:min(100%,477px)}
.pp-auth .sd-auth-original-art{image-rendering:auto;object-fit:contain}
.pp-auth .sd-auth-hero{width:100%;max-height:none}
.pp-auth .sd-auth-fields input:not([type=checkbox]){font-size:16px}
.pp-auth .sd-auth-tabs button,.pp-auth .sd-auth-submit,.pp-auth .sd-auth-providers button{touch-action:manipulation}
@media(min-width:768px){.pp-auth{min-height:100svh;align-items:center;padding:32px 24px!important}.pp-auth .fn-auth-main{border-radius:24px;box-shadow:0 18px 65px #20374d18}.pp-auth .sd-auth-form{padding:16px 25px 24px}}
@media(max-width:767px){.pp-auth .fn-auth-main{max-width:477px}.pp-auth .sd-auth-hero{aspect-ratio:477/510}.pp-auth .sd-auth-form{padding-left:clamp(14px,4vw,22px);padding-right:clamp(14px,4vw,22px)}}

/* Crisp, original 4K intro asset with vector branding; no upscaled screenshot text. */
.pp-auth .fn-auth-main{overflow:visible;border-radius:22px}
.pp-auth .sd-auth-hero{position:relative!important;aspect-ratio:477/410!important;height:auto!important;min-height:0;overflow:hidden!important;border-radius:22px 22px 16px 16px;background:#e8f5fb!important;isolation:isolate}
.pp-auth .sd-auth-crisp-picture{position:absolute;inset:0;display:block}
.pp-auth .sd-auth-crisp-backdrop{display:block;width:100%;height:100%;object-fit:cover;object-position:center 60%;image-rendering:auto}
.pp-auth .sd-auth-hero:after{content:"";position:absolute;inset:0;pointer-events:none;background:linear-gradient(180deg,#e9f7ff 0%,#e9f7fff2 24%,#e9f7ff44 49%,transparent 72%,#eff6ff3b 100%);z-index:1}
.pp-auth .sd-auth-crisp-brand{position:absolute;z-index:2;top:clamp(18px,5%,30px);left:12px;right:12px;display:flex;flex-direction:column;align-items:center;text-align:center}
.pp-auth .sd-auth-crisp-brand img{width:clamp(40px,11vw,54px);height:clamp(40px,11vw,54px);object-fit:contain;margin-bottom:7px;filter:drop-shadow(0 2px 3px #ffffffa8)}
.pp-auth .sd-auth-crisp-brand strong{font-size:clamp(26px,7.3vw,38px);line-height:1.05;font-weight:850;letter-spacing:-1.4px;color:#15458e;text-shadow:0 1px 2px #fff9}
.pp-auth .sd-auth-crisp-brand strong span{color:#f47a14}
.pp-auth .sd-auth-crisp-brand p{font-size:clamp(13px,3.5vw,17px);font-weight:750;color:#164778;margin:8px 0 0;text-shadow:0 1px 2px #fff}
.pp-auth .fn-auth-toolbar{position:relative!important;top:auto!important;right:auto!important;z-index:5!important;display:flex;justify-content:flex-end;align-items:center;padding:10px 16px 0;min-height:42px}
.pp-auth .fn-auth-toolbar>button{display:initial!important}
.pp-auth .fn-auth-toolbar .fn-language{display:inline-flex!important;align-items:center;justify-content:center;gap:6px;max-width:100%;color:#23436c!important;background:#fff!important;border:1px solid #d8e2e8!important;border-radius:16px;padding:6px 10px;box-shadow:0 2px 6px #183b5310}
.pp-auth .fn-auth-toolbar .fn-language select{display:block!important;position:static!important;visibility:visible!important;opacity:1!important;max-width:155px;min-width:78px;width:auto!important;color:#23436c!important;background:transparent!important;font-size:13px!important;font-weight:650;border:0!important;appearance:auto!important;line-height:1.4!important}
.pp-auth .fn-auth-toolbar .fn-language svg{flex-shrink:0}
.pp-auth .sd-auth-form{padding-top:8px!important}
@media(max-width:767px){.pp-auth .fn-auth-main{border-radius:0}.pp-auth .sd-auth-hero{border-radius:0 0 17px 17px!important;aspect-ratio:477/390!important}.pp-auth .fn-auth-toolbar{padding:8px 16px 0}.pp-auth .sd-auth-form{padding-top:8px!important}}
@media(min-width:768px){.pp-auth .fn-auth-main{overflow:visible;border-radius:22px}.pp-auth .sd-auth-hero{border-radius:22px 22px 16px 16px!important}}

/* Restore the selected original auth design. Apply only modest mobile sizing adjustments. */
.pp-auth .sd-auth-language{display:flex;align-items:center;justify-content:flex-end;gap:8px;margin:0 0 9px;font-size:11px;font-weight:650;color:#5c6470}
.pp-auth .sd-auth-language .fn-auth-toolbar{position:static!important;display:block!important;min-height:0!important;padding:0!important;z-index:auto!important}
.pp-auth .sd-auth-language .fn-language{display:inline-flex!important;align-items:center;gap:6px;padding:5px 9px!important;background:#fff!important;border:1px solid #dce3e8!important;border-radius:12px!important;box-shadow:none!important}
.pp-auth .sd-auth-language .fn-language select{display:block!important;visibility:visible!important;opacity:1!important;position:static!important;min-width:80px;max-width:140px;width:auto!important;appearance:auto!important;background:transparent!important;color:#1c426c!important;border:0!important;font-size:12px!important}
@media(max-width:767px){
.pp-auth.pp-auth{padding:0!important;min-height:100svh;overflow-x:hidden}
.pp-auth .fn-auth-main{width:100%;max-width:477px;margin:0 auto;box-shadow:none;border-radius:0}
.pp-auth .sd-auth-hero{height:clamp(185px,29svh,270px)!important;aspect-ratio:auto!important;border-radius:0 0 17px 17px!important}
.pp-auth .sd-auth-crisp-brand{top:13px}
.pp-auth .sd-auth-crisp-brand img{width:37px;height:37px;margin-bottom:3px}
.pp-auth .sd-auth-crisp-brand strong{font-size:clamp(25px,6.8vw,31px)}
.pp-auth .sd-auth-crisp-brand p{font-size:12px;margin-top:4px}
.pp-auth .sd-auth-form{width:100%;max-width:440px;box-sizing:border-box;margin-inline:auto;padding:12px 18px max(18px,env(safe-area-inset-bottom))!important}
.pp-auth .sd-auth-language{margin-bottom:8px}
.pp-auth .sd-auth-heading{margin:11px 0 12px}
.pp-auth .sd-auth-fields{gap:9px}
.pp-auth .sd-auth-divider{margin:11px 0}
.pp-auth .sd-auth-guest{margin-top:10px}
}
@media(max-width:380px){.pp-auth .sd-auth-hero{height:clamp(168px,26svh,220px)!important}.pp-auth .sd-auth-form{padding-left:14px!important;padding-right:14px!important}}
@media(min-width:768px){.pp-auth .fn-auth-main{width:min(100%,520px);border-radius:24px;overflow:hidden}.pp-auth .sd-auth-hero{height:295px!important;aspect-ratio:auto!important;border-radius:24px 24px 16px 16px!important}.pp-auth .sd-auth-form{padding:15px 27px 25px!important}}

/* Clean, focused sign-in: preserve original illustration and language control. */
.pp-auth .sd-auth-crisp-brand{top:clamp(12px,3%,24px)}
.pp-auth .sd-auth-crisp-brand strong{font-size:clamp(24px,6.5vw,34px)}
.pp-auth .sd-auth-heading{margin:10px 0 12px}
.pp-auth .sd-auth-guest{width:100%;min-height:44px;margin:10px auto 0;border:1px solid #ceddee;border-radius:13px;background:#ffffff;color:#24517c;font-weight:700}
.pp-auth .sd-auth-legal{margin-top:10px;font-size:12px;line-height:1.5}
.pp-auth .sd-auth-about{display:flex;align-items:center;justify-content:center;min-height:44px;margin:6px auto 0;color:#174b80;font-size:13px;font-weight:750;text-decoration:underline;text-underline-offset:3px;touch-action:manipulation}
@media(max-width:767px){.pp-auth .sd-auth-hero{height:clamp(170px,25svh,225px)!important}.pp-auth .sd-auth-form{padding-top:9px!important;padding-bottom:max(14px,env(safe-area-inset-bottom))!important}.pp-auth .sd-auth-language{margin-bottom:7px}.pp-auth .sd-auth-heading{margin:8px 0 10px}.pp-auth .sd-auth-fields{gap:8px}.pp-auth .sd-auth-guest{margin-top:9px}}
@media(max-height:700px) and (max-width:767px){.pp-auth .sd-auth-hero{height:155px!important}.pp-auth .sd-auth-crisp-brand img{width:32px;height:32px}}
@media(max-height:620px) and (max-width:767px){.pp-auth .sd-auth-hero{height:105px!important}.pp-auth .sd-auth-crisp-brand{top:3px!important}.pp-auth .sd-auth-heading{margin:3px 0}.pp-auth .sd-auth-fields{gap:4px}.pp-auth .sd-auth-guest{margin-top:6px}}
@media(max-width:767px){#spotera-auth-screen .paper-chat-launch{position:absolute!important;top:calc(14px + env(safe-area-inset-top))!important;bottom:auto!important;inset-inline-end:20px!important;transform:none!important}}
@media(min-width:768px) and (max-height:840px){.pp-auth .sd-auth-hero{height:clamp(150px,23svh,200px)!important}}
`}</style>
    <main className="fn-auth-main">
      <header className="sd-auth-hero" aria-label="Spotera Deals">
        <picture className="sd-auth-crisp-picture"><source media="(min-width: 900px) and (min-resolution: 2dppx), (min-width: 1200px) and (min-resolution: 1.5dppx), (min-width: 1921px)" srcSet="/find-your-next/map-4k.webp"/><img className="sd-auth-crisp-backdrop" src="/find-your-next/map-1920.webp" alt="Dubai and UAE illustrated coastline" decoding="async" fetchPriority="high"/></picture>
        <div className="sd-auth-crisp-brand"><img src="/spotera-mark.svg" alt="" width="48" height="48"/><strong>Spotera<span>Deals</span></strong></div>
      </header>
      <section className="sd-auth-form">
        <div className="sd-auth-language"><span>{d('language')}</span><div className="fn-auth-toolbar"><LanguagePicker/></div></div>
        {!resetMode&&!resetToken&&<div className="sd-auth-tabs" role="tablist" aria-label={customerText("Authentication",language)}><button type="button" role="tab" aria-selected={activeTab==='login'} onClick={()=>{setActiveTab('login');setErrorMsg(null)}}>{d('login')}</button><button type="button" role="tab" aria-selected={activeTab==='register'} onClick={()=>{setActiveTab('register');setErrorMsg(null)}}>{d('register')}</button></div>}
        <div className="sd-auth-heading"><h1>{resetToken?d('choosePassword'):resetMode?d('reset'):activeTab==='login'?d('welcomeBack'):d('createAccount')}</h1>{resetToken ? <p>{d('passwordRule')}</p> : resetMode ? <p>{customerText('Enter your email to recover your account',language)}</p> : activeTab==='register' ? <p>{d('passwordRule')}</p> : null}</div>
        {targetDeal&&<p className="fn-notice">{targetDeal.title}</p>}{!fromProfile&&authModalReason&&<p className="fn-notice">{customerText(authModalReason,language)}</p>}{errorMsg&&<p role="alert" className="fn-error">{customerText(errorMsg,language)}</p>}
        {(resetMode||resetToken)?<form className="sd-auth-recovery sd-auth-fields" onSubmit={handlePasswordRecovery}>{!resetToken?<label>{d('email')}<input type="email" required autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)}/></label>:<label>{d('newPassword')}<input type="password" required minLength={12} maxLength={128} autoComplete="new-password" value={resetPassword} onChange={e=>setResetPassword(e.target.value)}/></label>}<button className="sd-auth-submit" disabled={isSubmitting}>{isSubmitting?d('wait'):resetToken?d('reset'):d('resetLink')}</button><button type="button" className="sd-auth-back" onClick={()=>{setResetMode(false);setResetToken('');setErrorMsg(null)}}>{d('back')}</button></form>:
        <form onSubmit={handleSubmit} className="sd-auth-fields">
          {activeTab==='register'&&<label>{d('name')}<input required maxLength={120} autoComplete="name" value={fullName} onChange={e=>setFullName(e.target.value)} placeholder={d('name')}/></label>}
          <label>{d('email')}<input type="email" required maxLength={254} autoComplete="email" placeholder="name@example.com" dir="ltr" value={email} onChange={e=>setEmail(e.target.value)}/></label>
          <label>{d('password')}<span className="fn-password"><input type={showPassword?'text':'password'} required minLength={activeTab==='register'?12:1} maxLength={128} autoComplete={activeTab==='login'?'current-password':'new-password'} value={password} onChange={e=>setPassword(e.target.value)} /><button type="button" aria-pressed={showPassword} aria-label={showPassword?d('hidePassword'):d('showPassword')} onClick={()=>setShowPassword(!showPassword)}>{showPassword?<EyeOff size={18}/>:<Eye size={18}/>}</button></span></label>
          {activeTab==='register'&&<label className="fn-consent"><input type="checkbox" required checked={consent} onChange={e=>setConsent(e.target.checked)}/><span>{d('consent')}</span></label>}
          {activeTab==='login'&&<button type="button" className="sd-auth-forgot min-h-[44px]" onClick={()=>{setResetMode(true);setErrorMsg(null)}}>{d('forgot')}</button>}
          <button className="sd-auth-submit" type="submit" disabled={isSubmitting}>{isSubmitting?d('wait'):activeTab==='login'?d('login'):d('register')}</button>
        </form>}
        {!resetMode&&!resetToken&&providers.map(p=><button className="sd-auth-guest min-h-[44px]" disabled={isSubmitting} key={p} type="button" onClick={()=>signIn(p)}>{customerText(p==='apple'?'Continue with Apple':'Continue with Google',language)}</button>)}
        {!resetMode&&!resetToken&&<button className="sd-auth-guest min-h-[44px]" type="button" onClick={handleGuest}>{d('guest')} →</button>}
        {!resetMode&&!resetToken&&<a className="sd-auth-about" href="/about" onClick={e=>{e.preventDefault();setActiveView('about')}}>{customerText("About SpoteraDeals",language)}</a>}
        <div className="sd-auth-legal">{customerText("By continuing, you agree to our",language)} <button type="button" onClick={()=>setActiveView('terms')}>{d('terms')}</button> {customerText('and',language)} <button type="button" onClick={()=>setActiveView('privacy')}>{d('privacy')}</button>{language==='ur'?' سے اتفاق کرتے ہیں۔':language==='zh'?'。':'.'}</div>
      </section>
    </main>
  </div>;
};


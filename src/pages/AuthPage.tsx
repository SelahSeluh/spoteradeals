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
import { GoogleSignInButton } from '../components/GoogleSignInButton';
import { authService } from '../services/authService';
import { safeSessionStorage } from '../utils/storage';
import { PaperWordmark } from '../components/Navbar';
import { ExpeditionSkyline } from '../components/ExpeditionScenery';
import { Language } from '../types';

export const AuthPage: React.FC = () => {
  const {
    handleAuthSuccess,
    continueAsGuest,
    setActiveView,
    authModalReason,
    hasEnteredApp,
    activeView,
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

  const targetDeal = selectedDealId ? deals.find((d) => d.id === selectedDealId) : null;

  const [activeTab, setActiveTab] = useState<'register' | 'login'>('login');
  const [showEmailForm,setShowEmailForm]=useState(()=>Boolean(new URLSearchParams(window.location.search).get('reset_token')));
  const [showEmailForm, setShowEmailForm] = useState(false);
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
    if (selectedDealId) {
      setActiveView('deal-detail');
    } else {
      const target = (activeView && !['auth','admin','partners'].includes(activeView)) ? activeView : 'home';
      setActiveView(target);
    }
  };

  const handleGoogleSuccess = (user: any, token?: string) => {
    handleAuthSuccess(user, token);
    showToast.success(`Welcome to SpoteraDeals, ${user.name || 'Member'}!`);
    navigateToDestination();
  };

  const handleGoogleError = (err: string) => {
    setErrorMsg(err);
    showToast.error(err);
  };

  const handleAppleAuth = () => {
    setErrorMsg('Apple sign-in is not available yet. Please use email or continue as a guest.');
  };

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
        setActiveView(selectedDealId ? 'deal-detail' : 'home');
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
          setActiveView(selectedDealId ? 'deal-detail' : 'home');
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
    navigateToDestination();
    showToast.info(customerText('Welcome! Browsing UAE family deals as a Guest.',language));
  };

  return <div className="fn-auth pp-auth"><style>{`
    .pp-auth{min-height:100svh;width:100%;position:relative;overflow:hidden;padding:22px 16px 45px;background:radial-gradient(circle at 9% 18%,#ffdcbf 0 4%,transparent 4.2%),radial-gradient(circle at 89% 82%,#bfe9d6 0 6%,transparent 6.2%),repeating-linear-gradient(0deg,transparent 0 32px,#3273a508 33px 34px),#f6f5e9}
    .pp-auth:before{content:"";position:absolute;inset:0;pointer-events:none;background-image:radial-gradient(#1a719218 1px,transparent 1px);background-size:22px 22px;opacity:.6}
    .pp-auth .fn-auth-main{width:min(100%,490px);margin-inline:auto;position:relative;z-index:1}
    .pp-auth .fn-auth-toolbar{display:flex;align-items:center;justify-content:space-between;margin-bottom:15px}
    .pp-auth .fn-auth-card{background:#fffefa;border:1.5px solid #c8d9d4;border-radius:30px;overflow:hidden;padding:0 26px 26px;box-shadow:0 9px 0 #d5e7de,0 24px 48px #315b6522}
    .pp-auth .sd-auth-ocean-header{height:239px;position:relative;overflow:hidden;margin:0 -26px 22px;background:radial-gradient(circle at 16% 22%,#ffcb8b 0 17px,transparent 18px),radial-gradient(circle at 88% 22%,#a9dfc6 0 30px,transparent 31px),linear-gradient(140deg,#d6f0ec,#e6f4fa 58%,#f8e6c9);text-align:center;isolation:isolate}
    .pp-auth .sd-auth-ocean-header:before{content:"";position:absolute;inset:0;background:repeating-linear-gradient(45deg,transparent 0 25px,#fff9 26px 27px);opacity:.25;pointer-events:none}
    .pp-auth .sd-auth-ocean-wave{position:absolute;left:-10%;width:120%;height:110px;border-radius:48% 52% 0 0;transform:rotate(-3deg)}
    .pp-auth .sd-auth-wave-back{bottom:-76px;background:#9bd3c5;transform:rotate(6deg)}
    .pp-auth .sd-auth-wave-mid{bottom:-92px;background:#ffe0a8;transform:rotate(-5deg)}
    .pp-auth .sd-auth-wave-front{bottom:-106px;background:#fffefa;transform:rotate(3deg)}
    .pp-auth .sd-auth-ocean-content{position:relative;z-index:1;padding:34px 12px 0}
    .pp-auth .sd-auth-ocean-wordmark{display:flex;align-items:center;justify-content:center;gap:11px;color:#17527a;font-size:27px;letter-spacing:-.04em;line-height:1.15}
    .pp-auth .sd-auth-ocean-wordmark img{object-fit:contain;background:#fffefa;border:2px solid #fff;border-radius:16px;padding:6px;box-shadow:0 5px 0 #8bbdb4;width:51px;height:51px}
    .pp-auth .sd-auth-ocean-wordmark span{color:#e77b37}
    .pp-auth .sd-auth-ocean-headline{color:#184c6b;font-size:22px;font-weight:850;letter-spacing:-.03em;margin:20px 0 5px}
    .pp-auth .sd-auth-ocean-subtitle{color:#437c83;font-size:14px;margin:0}
    .pp-auth .fn-auth-card>h1{text-align:center;color:#17527a;font-size:clamp(24px,5vw,29px);letter-spacing:-.035em;margin:2px 0 20px}
    .pp-auth .fn-auth-card label{color:#2c5966;font-weight:700}
    .pp-auth .fn-auth-card input:not([type="checkbox"]){border-radius:14px;border:1.5px solid #cbded9;background:#fbfdf9;min-height:47px}
    .pp-auth .fn-auth-card input:focus-visible{outline:2px solid #1685a9;outline-offset:2px}
    .pp-auth .fn-auth-card .fn-primary{background:#187aa5;color:#fff;border-radius:15px;box-shadow:0 4px 0 #0b557b;min-height:47px}
    .pp-auth .fn-auth-card .fn-primary:hover{background:#10658e}
    .pp-auth .fn-auth-card .fn-guest{color:#176c8b;font-weight:750}
    .pp-auth .fn-auth-card .pp-apple{border-radius:14px}
    .pp-auth .fn-auth-caption{text-align:center;color:#507b7c;margin-top:17px}
    @media(max-width:520px){.pp-auth{padding:10px 12px 30px}.pp-auth .fn-auth-card{padding:0 20px 22px;border-radius:26px}.pp-auth .sd-auth-ocean-header{margin:0 -20px 19px;height:215px}.pp-auth .sd-auth-ocean-content{padding-top:27px}.pp-auth .sd-auth-ocean-headline{font-size:20px}}

    /* Compact mobile-first auth sheet: retain all functional controls while removing decorative height. */
    .pp-auth{padding:8px 12px 20px}
    .pp-auth .fn-auth-main{width:min(100%,390px)}
    .pp-auth .fn-auth-toolbar{margin-bottom:7px}
    .pp-auth .fn-auth-card{border-radius:21px;padding:0 18px 14px;box-shadow:0 4px 0 #d5e7de,0 12px 28px #315b6518}
    .pp-auth .sd-auth-ocean-header{height:103px;margin:0 -18px 9px}
    .pp-auth .sd-auth-ocean-content{padding:16px 8px 0}
    .pp-auth .sd-auth-ocean-wordmark{font-size:20px;gap:7px}
    .pp-auth .sd-auth-ocean-wordmark img{width:35px;height:35px;padding:3px;border-radius:11px;box-shadow:0 3px 0 #8bbdb4}
    .pp-auth .sd-auth-ocean-headline{font-size:13px;margin:7px 0 0}
    .pp-auth .sd-auth-ocean-subtitle{display:none}
    .pp-auth .sd-auth-ocean-wave{height:54px}
    .pp-auth .sd-auth-wave-back{bottom:-39px}
    .pp-auth .sd-auth-wave-mid{bottom:-45px}
    .pp-auth .sd-auth-wave-front{bottom:-51px}
    .pp-auth .fn-auth-card>h1{font-size:20px;margin:3px 0 9px}
    .pp-auth .fn-auth-card form{margin-block:0}
    .pp-auth .fn-auth-card label{font-size:12px;margin-bottom:5px}
    .pp-auth .fn-auth-card input:not([type="checkbox"]){min-height:39px;border-radius:11px;padding-block:7px;font-size:14px}
    .pp-auth .fn-auth-card .fn-primary{min-height:40px;border-radius:11px;box-shadow:0 2px 0 #0b557b}
    .pp-auth .fn-auth-card .fn-auth-alternatives{margin-top:7px}
    .pp-auth .fn-auth-card .fn-outline,.pp-auth .fn-auth-card .fn-guest,.pp-auth .fn-auth-card .pp-apple{min-height:38px;border-radius:11px}
    .pp-auth .fn-auth-card .pp-auth-methods{margin-top:7px}
    .pp-auth .fn-auth-card .pp-provider-note{font-size:10px}
    .pp-auth .fn-auth-card .pp-guest-caption,.pp-auth .fn-auth-caption{display:none}
    .pp-auth .fn-auth-card .fn-auth-legal{margin-top:6px}
    @media(max-width:520px){.pp-auth{padding:6px 10px 14px}.pp-auth .fn-auth-card{padding:0 16px 12px;border-radius:20px}.pp-auth .sd-auth-ocean-header{height:100px;margin:0 -16px 9px}.pp-auth .sd-auth-ocean-content{padding-top:14px}.pp-auth .sd-auth-ocean-headline{font-size:13px}}
    @media(max-height:760px){.pp-auth .sd-auth-ocean-header{height:78px}.pp-auth .sd-auth-ocean-content{padding-top:9px}.pp-auth .sd-auth-ocean-headline{margin-top:3px}.pp-auth .fn-auth-card>h1{margin-bottom:6px}}
    .pp-auth .sd-auth-choices{display:grid;gap:10px;margin:4px 0 15px}.pp-auth .sd-auth-choices button{width:100%;display:flex;align-items:center;justify-content:center;gap:8px;min-height:43px;border-radius:13px;font-weight:750}.pp-auth .sd-auth-choices .fn-outline{border:1.5px solid #a9cec7;background:#fff;color:#17527a}.pp-auth .sd-auth-choices .fn-guest{background:#e9f4ed;color:#17527a;border:1px solid #c9e4d7}
    .pp-auth .sd-simple-actions{display:grid;gap:9px;margin:12px 0 10px}.pp-auth .sd-simple-actions button{width:100%;min-height:43px;display:flex;align-items:center;justify-content:center;gap:8px;font-size:14px;font-weight:750}.pp-auth .sd-simple-actions .fn-guest{background:#e7f4ee;border:1px solid #c9e4d9}.pp-auth .sd-simple-actions .fn-outline{background:#fffefa;border:1.5px solid #96b8b6;color:#17527a}.pp-auth .sd-simple-actions .fn-outline:hover{background:#eff8f5}
    @media(prefers-reduced-motion:reduce){.pp-auth .sd-auth-ocean-wave{transform:none}}
  `}</style>
    <div className="fn-auth-main"><div className="fn-auth-toolbar"><button onClick={handleGuest}>← {d('guest')}</button><LanguagePicker/></div>
      <section className="fn-auth-card"><div className="sd-auth-ocean-header"><div className="sd-auth-ocean-wave sd-auth-wave-back"/><div className="sd-auth-ocean-wave sd-auth-wave-mid"/><div className="sd-auth-ocean-wave sd-auth-wave-front"/><div className="sd-auth-ocean-content"><div className="sd-auth-ocean-wordmark"><img src="/spotera-mark.svg" alt="" width={30} height={30}/><strong>Spotera <span>Deals</span></strong></div><p className="sd-auth-ocean-headline">{language==='ar'?'أشياء جميلة بانتظارك': 'Good things are out there.'}</p><p className="sd-auth-ocean-subtitle">{language==='ar'?'اكتشفها معنا': 'Find them together.'}</p></div></div><h1>{resetToken?d('choosePassword'):resetMode?d('forgot'):!showEmailForm?(language==='ar'?'مرحباً بك في سبوتيرا':'Welcome to Spotera'):!showEmailForm?(language==='ar'?'مرحباً بك في سبوتيرا':'Welcome to Spotera'):activeTab==='login'?(language==='ar'?'مرحباً بعودتك':'Welcome back'):d('createAccount')}</h1><p className="sr-only">{d('discovery')}</p>
      {targetDeal&&<p className="fn-notice">{targetDeal.title}</p>}{authModalReason&&<p className="fn-notice">{customerText(authModalReason,language)}</p>}{errorMsg&&<p role="alert" className="fn-error">{customerText(errorMsg,language)}</p>}
      
      {!resetMode&&!resetToken&&!showEmailForm&&<div className="sd-auth-choices"><button className="fn-primary" type="button" onClick={()=>{setActiveTab('login');setShowEmailForm(true);setErrorMsg(null)}}>{d('login')}</button><button className="fn-outline" type="button" onClick={()=>{setActiveTab('register');setShowEmailForm(true);setErrorMsg(null)}}>{d('register')}</button><button className="fn-guest" type="button" onClick={handleGuest}><Compass size={17}/>{language==='en'?'Explore as guest':d('guest')}</button></div>}
      {!showEmailForm&&!resetMode&&!resetToken&&<div className="sd-simple-actions"><button className="fn-primary" type="button" onClick={()=>{setActiveTab('login');setShowEmailForm(true)}}>{d('login')}</button><button className="fn-outline" type="button" onClick={()=>{setActiveTab('register');setShowEmailForm(true)}}>{d('register')}</button><button className="fn-guest" type="button" onClick={handleGuest}><Compass size={17}/>{language==='en'?'Continue as guest':d('guest')}</button></div>}
      {(resetMode||resetToken)?<form onSubmit={handlePasswordRecovery}>
        {!resetToken?<label>{d('email')}<input type="email" required autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)}/></label>:<label>{d('newPassword')}<input type="password" required minLength={12} maxLength={128} autoComplete="new-password" value={resetPassword} onChange={e=>setResetPassword(e.target.value)}/></label>}
        <button className="fn-primary" disabled={isSubmitting}>{isSubmitting?d('wait'):resetToken?d('reset'):d('resetLink')}</button><button type="button" className="fn-text-button" onClick={()=>{setResetMode(false);setResetToken('');setErrorMsg(null)}}>{d('back')}</button>
      </form>:showEmailForm?<form onSubmit={handleSubmit}>
        {activeTab==='register'&&<label>{d('name')}<input required maxLength={120} autoComplete="name" value={fullName} onChange={e=>setFullName(e.target.value)}/></label>}
        <label>{d('email')}<input type="email" required maxLength={254} autoComplete="email" placeholder="you@example.com" dir="ltr" value={email} onChange={e=>setEmail(e.target.value)}/></label>
        <label>{d('password')}<span className="fn-password"><input type={showPassword?'text':'password'} required minLength={activeTab==='register'?12:1} maxLength={128} autoComplete={activeTab==='login'?'current-password':'new-password'} value={password} onChange={e=>setPassword(e.target.value)}/><button type="button" aria-label={showPassword?d('hidePassword'):d('showPassword')} onClick={()=>setShowPassword(!showPassword)}>{showPassword?<EyeOff size={18}/>:<Eye size={18}/>}</button></span></label>
        {activeTab==='register'&&<label className="fn-consent"><input type="checkbox" required checked={consent} onChange={e=>setConsent(e.target.checked)}/><span>{d('consent')}</span></label>}
        <button className="fn-primary" type="submit" disabled={isSubmitting}>{isSubmitting?d('wait'):activeTab==='login'?d('login'):d('register')}</button>
        {activeTab==='login'&&<button className="fn-text-button" type="button" onClick={()=>{setResetMode(true);setErrorMsg(null)}}>{d('forgot')}</button>}
      </form>:null}
      {!resetMode&&!resetToken&&showEmailForm&&<div className="fn-auth-alternatives"><button className="fn-text-button" type="button" onClick={()=>{setShowEmailForm(false);setErrorMsg(null)}}>{d('back')}</button><button className="fn-outline" aria-pressed={activeTab==='register'} onClick={()=>{setActiveTab(activeTab==='login'?'register':'login');setErrorMsg(null)}}>{activeTab==='login'?d('register'):d('login')}</button></div>}
      {!resetMode&&!resetToken&&showEmailForm&&<div className="pp-auth-methods"><GoogleSignInButton label={customerText("Continue with Google",language)} disabled onSuccess={handleGoogleSuccess} onError={handleGoogleError}/><button className="pp-apple" disabled title={customerText("Google & Apple sign-in coming soon. Use email or browse as a guest.",language)} onClick={handleAppleAuth}><svg aria-hidden="true" width="19" height="21" viewBox="0 0 24 24" fill="currentColor"><path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.3.76 3.1.82 1.2-.24 2.35-.95 3.63-.86 1.53.12 2.68.73 3.44 1.83-3.15 1.89-2.4 6.04.49 7.2-.58 1.52-1.33 3.03-2.67 3.99ZM12.03 7.25c-.15-2.25 1.68-4.1 3.79-4.28.29 2.6-2.36 4.55-3.79 4.28Z"/></svg> {customerText("Continue with Apple",language)}</button><small className="pp-provider-note">{customerText('Google & Apple sign-in coming soon. Use email or browse as a guest.',language)}</small></div>}<p className="pp-guest-caption">{customerText('Explore deals without an account',language)}</p><div className="fn-auth-legal"><button onClick={()=>setActiveView('terms')}>{d('terms')}</button><span> · </span><button onClick={()=>setActiveView('privacy')}>{d('privacy')}</button></div>
      </section><p className="fn-auth-caption">{d('tagline')}</p>
    </div><PublicIntro/>
  </div>;
};

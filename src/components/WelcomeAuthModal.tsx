import {LocaleText} from './LocaleText';
import React, { useState } from 'react';
import {
  X,
  Mail,
  Lock,
  User,
  ArrowRight,
  Eye,
  EyeOff,
  Sparkles,
  ChevronLeft,
  ShieldCheck,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useToast } from '../context/ToastContext';
import { SpoteraLogo } from './SpoteraLogo';
import { authService } from '../services/authService';

interface WelcomeAuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const WelcomeAuthModal: React.FC<WelcomeAuthModalProps> = ({ isOpen, onClose }) => {
  const { handleAuthSuccess, continueAsGuest, authModalReason } = useApp();
  const { showToast } = useToast();

  const [authView, setAuthView] = useState<'main' | 'email-login' | 'email-register'>('main');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail) {
      setErrorMsg('Please enter your email address.');
      return;
    }

    if (!password || (authView === 'email-register' && password.length < 12)) {
      setErrorMsg(authView === 'email-register' ? 'Use at least 12 characters when creating an account.' : 'Please enter your password.');
      return;
    }

    setIsSubmitting(true);

    if (authView === 'email-register') {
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
        onClose();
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
        showToast.success(`Welcome back, ${res.user.name || 'Member'}!`);
        onClose();
      } else {
        setErrorMsg(res.message || 'Invalid email or password.');
        showToast.error(res.message || 'Invalid credentials.');
      }
    }
  };

  const handleGuest = () => {
    continueAsGuest();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
      <div className="relative w-full max-w-md bg-white text-slate-900 rounded-2xl shadow-xl border border-slate-200 p-6 sm:p-7 space-y-5 my-6 font-sans select-none">
        
        {/* Top navigation row */}
        <div className="flex items-center justify-between">
          {authView !== 'main' ? (
            <button
              onClick={() => {
                setAuthView('main');
                setErrorMsg(null);
              }}
              className="flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-slate-900 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
              <span><LocaleText value={"Back"}/></span>
            </button>
          ) : (
            <div />
          )}

          <button
            onClick={handleGuest}
            className="p-1 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
            title="Close / Continue as Guest"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Logo & Headline */}
        <div className="text-center flex flex-col items-center space-y-1.5">
          <SpoteraLogo size="md" variant="light" showTagline={false} />
          <h2 className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight">
            {authView === 'email-register'
              ? 'Create Your Account'
              : authView === 'email-login'
              ? 'Log In'
              : 'Sign in to SpoteraDeals'}
          </h2>
          <p className="text-xs text-slate-500 max-w-xs leading-relaxed">
            {authModalReason || 'Access your vouchers, save favorite deals, and book instantly.'}
          </p>
        </div>

        {/* Reason Banner if triggered by action */}
        {authModalReason && (
          <div className="bg-amber-50 border border-amber-200 rounded-xl px-3 py-2 flex items-center gap-2 text-amber-800 text-xs font-medium">
            <Sparkles className="w-4 h-4 text-[#FD9302] shrink-0" />
            <span>{authModalReason}</span>
          </div>
        )}

        {/* Error Message */}
        {errorMsg && (
          <div className="bg-rose-50 border border-rose-200 rounded-xl px-3.5 py-2 text-rose-700 text-xs font-semibold text-center">
            {errorMsg}
          </div>
        )}

        {/* MAIN VIEW: 4 Direct Options */}
        {authView === 'main' ? (
          <div className="space-y-3 pt-1">
            {/* Register */}
            <button
              onClick={() => {
                setAuthView('email-register');
                setErrorMsg(null);
              }}
              className="w-full py-2.5 px-4 bg-[#0D9CFD] hover:bg-[#0b8de5] active:scale-[0.99] text-white rounded-xl text-xs sm:text-sm font-bold shadow-xs transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <User className="w-4 h-4" />
              <span><LocaleText value={"Register"}/></span>
            </button>

            {/* Log In */}
            <button
              onClick={() => {
                setAuthView('email-login');
                setErrorMsg(null);
              }}
              className="w-full py-2.5 px-4 bg-white hover:bg-slate-50 active:scale-[0.99] text-slate-800 rounded-xl text-xs sm:text-sm font-bold border border-slate-300 transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <Mail className="w-4 h-4 text-slate-600" />
              <span><LocaleText value={"Log In"}/></span>
            </button>

            {/* Continue as Guest */}
            <button
              onClick={handleGuest}
              className="w-full py-2.5 px-4 bg-slate-50 hover:bg-slate-100 active:scale-[0.99] text-slate-700 rounded-xl text-xs sm:text-sm font-semibold border border-slate-200 transition-colors flex items-center justify-center gap-2 cursor-pointer mt-1"
            >
              <span><LocaleText value={"Continue as Guest"}/></span>
              <ArrowRight className="w-4 h-4 text-slate-400" />
            </button>
          </div>
        ) : (
          /* EMAIL FORM VIEW */
          <form onSubmit={handleSubmit} className="space-y-3 pt-1">
            {authView === 'email-register' && (
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1"><LocaleText value={"Full Name"}/></label>
                <div className="relative">
                  <input
                    type="text"
                    placeholder="e.g. Sarah Al Hashimi"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    required
                    className="w-full px-3 py-2 pl-9 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0D9CFD]"
                  />
                  <User className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                </div>
              </div>
            )}

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1"><LocaleText value={"Email Address"}/></label>
              <div className="relative">
                <input
                  type="email"
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full px-3 py-2 pl-9 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0D9CFD]"
                />
                <Mail className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1"><LocaleText value={"Password"}/></label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="w-full px-3 py-2 pl-9 pr-9 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0D9CFD]"
                />
                <Lock className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-2.5 bg-[#0D9CFD] hover:bg-[#0b8de5] active:scale-[0.99] text-white rounded-xl text-xs sm:text-sm font-bold shadow-xs transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              <span>{isSubmitting ? 'Processing...' : authView === 'email-register' ? 'Create Account' : 'Log In'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <div className="flex items-center justify-between pt-1 text-xs">
              <button
                type="button"
                onClick={() => setAuthView(authView === 'email-login' ? 'email-register' : 'email-login')}
                className="font-semibold text-[#0D9CFD] hover:underline cursor-pointer"
              >
                {authView === 'email-login'
                  ? "Don't have an account? Register"
                  : 'Already have an account? Log In'}
              </button>

              <button
                type="button"
                onClick={handleGuest}
                className="font-medium text-slate-500 hover:text-slate-800 cursor-pointer"
              ><LocaleText value={"Continue as Guest →"}/></button>
            </div>
          </form>
        )}

        <div className="pt-2 border-t border-slate-100 flex items-center justify-center gap-1.5 text-slate-400 text-[11px]">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
          <span><LocaleText value={"SpoteraDeals Verified UAE Platform"}/></span>
        </div>
      </div>
    </div>
  );
};

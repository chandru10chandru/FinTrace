import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ShieldCheck,
  X,
  Eye,
  EyeOff,
  CheckCircle2,
  Building2,
  ArrowRight,
  Sparkles,
  AlertCircle
} from 'lucide-react';
import { UserSession } from '../../types';

interface ClerkAuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (session: UserSession) => void;
  initialMode?: 'signin' | 'signup';
}

interface StepItemProps {
  step: number;
  title: string;
  description: string;
  isActive: boolean;
  isCompleted?: boolean;
}

function StepItem({ step, title, description, isActive, isCompleted }: StepItemProps) {
  return (
    <div
      className={`flex items-start gap-3.5 p-3 rounded-2xl transition-all duration-300 ${
        isActive
          ? 'bg-white/95 text-[#26251E] shadow-lg backdrop-blur-md'
          : 'bg-black/30 text-white/90 backdrop-blur-sm hover:bg-black/40'
      }`}
    >
      <div
        className={`w-7 h-7 rounded-xl flex items-center justify-center text-xs font-semibold shrink-0 transition-colors ${
          isActive
            ? 'bg-[#26251E] text-white'
            : isCompleted
            ? 'bg-emerald-500 text-white'
            : 'bg-white/20 text-white'
        }`}
      >
        {isCompleted ? <CheckCircle2 className="w-4 h-4" /> : step}
      </div>
      <div>
        <div className={`text-xs font-semibold tracking-wide ${isActive ? 'text-[#26251E]' : 'text-white'}`}>
          {title}
        </div>
        <div className={`text-[11px] leading-snug mt-0.5 ${isActive ? 'text-[#66645E]' : 'text-white/70'}`}>
          {description}
        </div>
      </div>
    </div>
  );
}

interface SocialButtonProps {
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
  disabled?: boolean;
}

function SocialButton({ icon, label, onClick, disabled }: SocialButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="flex items-center justify-center gap-2.5 w-full h-11 px-4 rounded-xl border border-[#E6E5E0] bg-[#FFFFFF] hover:bg-[#F7F7F4] active:scale-[0.99] transition-all text-xs font-medium text-[#26251E] shadow-sm disabled:opacity-50"
    >
      {icon}
      <span>{label}</span>
    </button>
  );
}

interface InputGroupProps {
  label: string;
  type: string;
  value: string;
  onChange: (val: string) => void;
  placeholder: string;
  required?: boolean;
  rightElement?: React.ReactNode;
}

function InputGroup({ label, type, value, onChange, placeholder, required, rightElement }: InputGroupProps) {
  return (
    <div className="space-y-1.5">
      <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#66645E]">
        {label}
      </label>
      <div className="relative">
        <input
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          required={required}
          className="w-full h-11 px-3.5 pr-10 text-xs text-[#26251E] placeholder:text-[#9E9C94] bg-[#F7F7F4] border border-[#E6E5E0] rounded-xl focus:outline-none focus:border-[#C08532] focus:bg-white focus:ring-2 focus:ring-[#C08532]/10 transition-all"
        />
        {rightElement && (
          <div className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8A8880]">
            {rightElement}
          </div>
        )}
      </div>
    </div>
  );
}

export function ClerkAuthModal({ isOpen, onClose, onSuccess, initialMode = 'signin' }: ClerkAuthModalProps) {
  const [mode, setMode] = useState<'signin' | 'signup'>(initialMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [institution, setInstitution] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMessage('');

    // Simulate / Connect authentication
    setTimeout(() => {
      setLoading(false);
      const sessionUser: UserSession = {
        name: name.trim() || (email.split('@')[0] ? email.split('@')[0].replace('.', ' ') : 'Analyst'),
        email: email.trim() || 'analyst@fintrace.in',
        role: 'Senior Research Analyst',
        institution: institution.trim() || 'Institutional Research',
      };
      onSuccess(sessionUser);
      onClose();
    }, 700);
  };

  const handleOAuthLogin = (provider: 'google' | 'github') => {
    setLoading(true);
    setErrorMessage('');
    setTimeout(() => {
      setLoading(false);
      const demoUser: UserSession = {
        name: provider === 'google' ? 'Google Research Analyst' : 'GitHub Dev Analyst',
        email: provider === 'google' ? 'analyst@google-demo.fintrace.in' : 'dev@github-demo.fintrace.in',
        role: 'Verified Analyst',
        institution: 'Institutional Equity Research',
      };
      onSuccess(demoUser);
      onClose();
    }, 800);
  };

  const handleGuestBypass = () => {
    const guestUser: UserSession = {
      name: 'Anand Sharma',
      email: 'anand.sharma@research.institution.in',
      role: 'Research Analyst',
      institution: 'Institutional Research Desk',
    };
    onSuccess(guestUser);
    onClose();
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/60 backdrop-blur-md">
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 12 }}
          transition={{ duration: 0.3, ease: 'easeOut' }}
          className="relative flex flex-col lg:flex-row w-full max-w-4xl max-h-[90vh] bg-[#F7F7F4] rounded-3xl overflow-hidden shadow-2xl border border-[#E6E5E0]"
        >
          {/* Close button */}
          <button
            onClick={onClose}
            aria-label="Close authentication"
            className="absolute top-4 right-4 z-30 w-8 h-8 rounded-full bg-white/90 hover:bg-white text-[#26251E] flex items-center justify-center shadow-md border border-[#E6E5E0] transition-transform active:scale-90"
          >
            <X className="w-4 h-4" />
          </button>

          {/* LEFT COLUMN: HERO WITH SPECIFIED BACKGROUND VIDEO & STEPS (w-[52%] lg:flex) */}
          <div className="hidden lg:flex lg:w-[52%] relative flex-col items-center justify-end pb-8 px-6 rounded-2xl m-3 overflow-hidden shadow-xl bg-black min-h-[580px] shrink-0">
            {/* Background Video with exact requested URL */}
            <video
              className="absolute inset-0 w-full h-full object-cover opacity-80"
              autoPlay
              muted
              loop
              playsInline
            >
              <source
                src="https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260506_081238_406ed0e3-5d83-436e-a512-0bbff7ec5b95.mp4"
                type="video/mp4"
              />
            </video>

            {/* Gradient Scrim */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/40 to-black/30 pointer-events-none" />

            {/* Top Brand Header */}
            <div className="absolute top-6 left-6 z-10 flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-blue-600/90 backdrop-blur-md flex items-center justify-center text-white shadow-md">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <span className="font-serif italic font-bold text-lg text-white tracking-wide">
                FinTrace
              </span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-white/15 text-white/90 border border-white/20">
                Institutional
              </span>
            </div>

            {/* Content & 3 Steps Overlay */}
            <div className="relative z-10 w-full space-y-4">
              <div>
                <h3 className="text-xl font-bold text-white tracking-tight leading-tight">
                  Search. Understand. Trace Evidence.
                </h3>
                <p className="text-xs text-white/75 mt-1 leading-relaxed">
                  Join institutional researchers analyzing Indian corporate disclosures with audited traceability.
                </p>
              </div>

              {/* 3 Steps matching the template */}
              <div className="space-y-2 pt-1">
                <StepItem
                  step={1}
                  title="Register your identity"
                  description="Institutional credential or verified researcher profile"
                  isActive={true}
                />
                <StepItem
                  step={2}
                  title="Select your research coverage"
                  description="NIFTY 50, debt disclosures, quarterly filings & SEBI orders"
                  isActive={false}
                />
                <StepItem
                  step={3}
                  title="Access institutional workspace"
                  description="Inspect period-aware filings with direct paragraph citations"
                  isActive={false}
                />
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: LIGHT FORM WITH CLEAN SMOOTH SCROLLING */}
          <div className="w-full lg:w-[48%] flex flex-col justify-between p-6 sm:p-8 bg-[#FFFFFF] overflow-y-auto max-h-[90vh] scrollbar-thin">
            <div className="space-y-5">
              {/* Header */}
              <div>
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#EEE7DC] text-[#C08532] mb-2">
                  <Sparkles className="w-3 h-3" />
                  Clerk Authentication
                </div>
                <h2 className="text-xl font-bold text-[#26251E] tracking-tight">
                  {mode === 'signup' ? 'Create Research Profile' : 'Sign in to FinTrace'}
                </h2>
                <p className="text-xs text-[#66645E] mt-1">
                  Access period-aware financial intelligence and corporate disclosures.
                </p>
              </div>

              {/* Tab Switcher */}
              <div className="flex p-1 rounded-xl bg-[#F2F1ED] border border-[#E6E5E0]">
                <button
                  type="button"
                  onClick={() => setMode('signin')}
                  className={`flex-1 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                    mode === 'signin'
                      ? 'bg-white text-[#26251E] shadow-sm'
                      : 'text-[#66645E] hover:text-[#26251E]'
                  }`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => setMode('signup')}
                  className={`flex-1 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                    mode === 'signup'
                      ? 'bg-white text-[#26251E] shadow-sm'
                      : 'text-[#66645E] hover:text-[#26251E]'
                  }`}
                >
                  Create Account
                </button>
              </div>

              {/* Social Login Buttons */}
              <div className="grid grid-cols-2 gap-2.5">
                <SocialButton
                  icon={
                    <svg className="w-4 h-4" viewBox="0 0 24 24">
                      <path
                        fill="#4285F4"
                        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                      />
                      <path
                        fill="#34A853"
                        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                      />
                      <path
                        fill="#EA4335"
                        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                      />
                    </svg>
                  }
                  label="Google"
                  onClick={() => handleOAuthLogin('google')}
                  disabled={loading}
                />
                <SocialButton
                  icon={
                    <svg className="w-4 h-4 fill-current text-[#26251E]" viewBox="0 0 24 24">
                      <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
                    </svg>
                  }
                  label="GitHub"
                  onClick={() => handleOAuthLogin('github')}
                  disabled={loading}
                />
              </div>

              {/* Divider */}
              <div className="relative flex items-center justify-center">
                <div className="w-full border-t border-[#E6E5E0]" />
                <span className="absolute bg-[#FFFFFF] px-3 text-[10px] uppercase font-semibold text-[#8A8880] tracking-wider">
                  or with email
                </span>
              </div>

              {/* Error message */}
              {errorMessage && (
                <div className="flex items-center gap-2 p-2.5 rounded-xl bg-red-50 text-red-700 text-xs border border-red-200">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{errorMessage}</span>
                </div>
              )}

              {/* Credential Form */}
              <form onSubmit={handleSubmit} className="space-y-3.5">
                {mode === 'signup' && (
                  <InputGroup
                    label="Full Name"
                    type="text"
                    value={name}
                    onChange={setName}
                    placeholder="e.g. Anand Sharma"
                    required
                  />
                )}

                <InputGroup
                  label="Institutional Email"
                  type="email"
                  value={email}
                  onChange={setEmail}
                  placeholder="analyst@institution.com"
                  required
                />

                {mode === 'signup' && (
                  <InputGroup
                    label="Research Institution"
                    type="text"
                    value={institution}
                    onChange={setInstitution}
                    placeholder="e.g. Equity Research Capital"
                  />
                )}

                <InputGroup
                  label="Password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={setPassword}
                  placeholder="••••••••••••"
                  required
                  rightElement={
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="p-1 hover:text-[#26251E] transition-colors"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  }
                />

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full h-11 bg-[#26251E] hover:bg-[#38362D] text-white rounded-xl text-xs font-semibold flex items-center justify-center gap-2 shadow-md transition-all active:scale-[0.99] disabled:opacity-50 mt-1"
                >
                  {loading ? (
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <>
                      <span>{mode === 'signup' ? 'Create Research Profile' : 'Access Workspace'}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </>
                  )}
                </button>
              </form>
            </div>

            {/* Quick Demo Bypass for Instant Testing */}
            <div className="pt-4 border-t border-[#E6E5E0] mt-4">
              <button
                type="button"
                onClick={handleGuestBypass}
                className="w-full py-2 px-3 rounded-xl bg-[#F2F1ED] hover:bg-[#EEE7DC] text-[#26251E] text-xs font-medium flex items-center justify-center gap-2 transition-all border border-[#E6E5E0]"
              >
                <Building2 className="w-3.5 h-3.5 text-[#C08532]" />
                <span>Instant Demo: Continue as Guest Analyst</span>
              </button>
              <p className="text-[10px] text-center text-[#8A8880] mt-2">
                Powered by Clerk Auth & FinTrace SEC/BSE Data Engine
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}

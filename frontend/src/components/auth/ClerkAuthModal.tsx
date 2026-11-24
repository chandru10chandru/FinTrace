import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  CheckCircle2,
  Sparkles,
  ArrowRight,
} from 'lucide-react';
import { SignIn, SignUp } from '@clerk/clerk-react';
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

const HAS_CLERK = Boolean(import.meta.env.VITE_CLERK_PUBLISHABLE_KEY);

export function ClerkAuthModal({ isOpen, onClose, onSuccess, initialMode = 'signin' }: ClerkAuthModalProps) {
  const [mode, setMode] = useState<'signin' | 'signup'>(initialMode);

  if (!isOpen) return null;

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
          className="relative flex flex-col lg:flex-row w-full max-w-4xl max-h-[92vh] bg-[#F7F7F4] rounded-3xl overflow-hidden shadow-2xl border border-[#E6E5E0]"
        >
          {/* Close button */}
          <button
            onClick={onClose}
            aria-label="Close authentication"
            className="absolute top-4 right-4 z-30 w-8 h-8 rounded-full bg-white/90 hover:bg-white text-[#26251E] flex items-center justify-center shadow-md border border-[#E6E5E0] transition-transform active:scale-90"
          >
            <X className="w-4 h-4" />
          </button>

          {/* LEFT COLUMN: HERO WITH LIVE MOTION BACKGROUND & STEPS */}
          <div className="hidden lg:flex lg:w-[48%] relative flex-col items-center justify-end pb-8 px-6 rounded-2xl m-3 overflow-hidden shadow-xl bg-black min-h-[580px] shrink-0">
            <video
              className="absolute inset-0 w-full h-full object-cover opacity-80"
              autoPlay
              muted
              loop
              playsInline
            >
              <source
                src="/media/fintrace-motion-bg.mp4"
                type="video/mp4"
              />
            </video>

            {/* Gradient Scrim */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/40 to-black/30 pointer-events-none" />

            {/* Top Brand Header */}
            <div className="absolute top-6 left-6 z-10 flex items-center gap-2.5">
              <img
                src="/media/fintrace-logo.jpg"
                alt="FinTrace Logo"
                className="h-9 w-auto rounded-lg object-contain bg-white/90 p-1 shadow-sm"
              />
              <span className="font-serif italic font-bold text-lg text-white tracking-wide">
                FinTrace
              </span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-white/15 text-white/90 border border-white/20">
                Institutional SSO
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

              {/* 3 Steps */}
              <div className="space-y-2 pt-1">
                <StepItem
                  step={1}
                  title="Verify Institutional SSO"
                  description="Google, GitHub, or institutional email via Clerk"
                  isActive={true}
                />
                <StepItem
                  step={2}
                  title="Select Coverage Universe"
                  description="NIFTY 50, debt disclosures, quarterly filings & BSE reports"
                  isActive={false}
                />
                <StepItem
                  step={3}
                  title="Generate Audited Reports"
                  description="Statutory traceability down to page and paragraph"
                  isActive={false}
                />
              </div>

              {/* Quick bypass button */}
              <div className="pt-2">
                <button
                  type="button"
                  onClick={handleGuestBypass}
                  className="w-full py-2.5 px-4 rounded-xl bg-white/15 hover:bg-white/25 border border-white/20 text-white text-xs font-semibold backdrop-blur-md transition-all flex items-center justify-center gap-2"
                >
                  <span>Continue as Guest Research Analyst</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: OFFICIAL CLERK SIGN-IN / SIGN-UP FORM */}
          <div className="w-full lg:w-[52%] flex flex-col justify-start p-6 sm:p-8 bg-[#FFFFFF] overflow-y-auto max-h-[92vh] scrollbar-thin">
            <div className="space-y-4">
              {/* Header */}
              <div>
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#EEE7DC] text-[#C08532] mb-2">
                  <Sparkles className="w-3 h-3" />
                  Verified Clerk Authentication
                </div>
                <h2 className="text-xl font-bold text-[#26251E] tracking-tight">
                  {mode === 'signup' ? 'Create Research Profile' : 'Sign in to FinTrace'}
                </h2>
                <p className="text-xs text-[#66645E] mt-1">
                  Access live market intelligence, statutory filings, and period-aware research tools.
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

              {/* Clerk Live Component Container */}
              <div className="flex justify-center items-center py-2">
                {HAS_CLERK ? (
                  mode === 'signin' ? (
                    <SignIn
                      routing="virtual"
                      appearance={{
                        elements: {
                          rootBox: 'w-full',
                          card: 'shadow-none border-0 p-0 bg-transparent w-full',
                          headerTitle: 'hidden',
                          headerSubtitle: 'hidden',
                          footer: 'hidden',
                        },
                      }}
                    />
                  ) : (
                    <SignUp
                      routing="virtual"
                      appearance={{
                        elements: {
                          rootBox: 'w-full',
                          card: 'shadow-none border-0 p-0 bg-transparent w-full',
                          headerTitle: 'hidden',
                          headerSubtitle: 'hidden',
                          footer: 'hidden',
                        },
                      }}
                    />
                  )
                ) : (
                  <div className="space-y-3 w-full py-4 text-center">
                    <p className="text-xs text-[#66645E]">
                      Direct guest login mode is active.
                    </p>
                    <button
                      type="button"
                      onClick={handleGuestBypass}
                      className="w-full py-3 rounded-xl bg-[#F9591F] text-white text-xs font-bold shadow-md hover:bg-[#E04810] transition-all"
                    >
                      Enter Research Workspace
                    </button>
                  </div>
                )}
              </div>

              {/* Bottom Quick Guest Bypass Option */}
              <div className="pt-3 border-t border-[#E6E5E0] text-center">
                <button
                  type="button"
                  onClick={handleGuestBypass}
                  className="text-xs font-semibold text-[#8A8880] hover:text-[#26251E] transition-colors"
                >
                  Or explore as guest analyst &rarr;
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}

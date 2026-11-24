import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  Eye,
  EyeOff,
  ArrowRight,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';
import { UserSession } from '../types';

interface AuthModalProps {
  isOpen: boolean;
  initialMode?: 'signin' | 'signup';
  onClose: () => void;
  onSuccess: (session: UserSession) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  initialMode = 'signin',
  onClose,
  onSuccess,
}) => {
  const [mode, setMode] = useState<'signin' | 'signup'>(initialMode);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);

  // Handle escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Lock body scroll
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email || !email.includes('@') || !email.includes('.')) {
      setError('Please provide a valid institutional email address.');
      return;
    }

    if (!password || password.length < 6) {
      setError('Password must contain at least 6 characters.');
      return;
    }

    if (mode === 'signup') {
      if (!fullName.trim()) {
        setError('Please provide your full name.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match.');
        return;
      }
    }

    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      onSuccess({
        name: fullName.trim() || email.split('@')[0],
        email: email.trim(),
        role: 'Research Analyst',
        institution: email.includes('@') ? email.split('@')[1] : 'Institutional Research',
      });
      onClose();
    }, 450);
  };

  const handleDemoLogin = () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      onSuccess({
        name: 'Anand Sharma',
        email: 'anand.sharma@research.institution.in',
        role: 'Senior Financial Analyst',
        institution: 'Institutional Research',
      });
      onClose();
    }, 250);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#26251E]/40 backdrop-blur-sm"
          />

          {/* Modal Container */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 14 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="relative w-full max-w-[920px] rounded-2xl bg-[#FFFFFF] border border-[#E6E5E0] shadow-[0_30px_70px_-15px_rgba(38,37,30,0.18)] overflow-hidden z-10 grid grid-cols-1 md:grid-cols-12"
          >
            {/* Close Button */}
            <button
              onClick={onClose}
              className="absolute top-4 right-4 z-20 p-2 rounded-lg bg-[#F2F1ED] hover:bg-[#E6E5E0] text-[#8A8880] hover:text-[#26251E] transition-colors"
              aria-label="Close dialog"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Left Column (Desktop Only): Brand Narrative & Visual */}
            <div className="hidden md:flex md:col-span-5 p-8 flex-col justify-between bg-[#F7F7F4] border-r border-[#E6E5E0] relative">
              <div className="space-y-6">
                {/* Brand Logo */}
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-md bg-[#26251E] flex items-center justify-center text-[#F7F7F4]">
                    <svg className="w-4 h-4 text-[#C08532]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                      <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                      <path d="M8 9h8" />
                      <path d="M8 14h5" />
                      <circle cx="17" cy="14" r="1.5" fill="#C08532" />
                    </svg>
                  </div>
                  <span className="text-sm font-semibold tracking-wider text-[#26251E] font-mono uppercase">
                    FINTRACE
                  </span>
                </div>

                <div className="space-y-2 pt-4">
                  <span className="text-[10px] font-mono text-[#C08532] tracking-widest uppercase">
                    RESEARCH ACCESS
                  </span>
                  <h3 className="text-2xl font-normal text-[#26251E] font-serif-editorial leading-tight">
                    Research begins with evidence.
                  </h3>
                  <p className="text-xs text-[#8A8880] leading-relaxed">
                    Enter an intelligent environment to search corporate disclosures, investigate reporting periods and trace findings to their verified sources.
                  </p>
                </div>

                {/* Capabilities list */}
                <div className="space-y-2.5 pt-6 border-t border-[#E6E5E0] text-[11px] font-mono text-[#8A8880]">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#34785C]" />
                    <span>Deterministic BM25 Retrieval</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#C08532]" />
                    <span>Period-Aware Disclosure Querying</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#34785C]" />
                    <span>Bit-for-Bit SHA-256 Provenance</span>
                  </div>
                </div>
              </div>

              {/* Quick Demo Login Option */}
              <div className="pt-6 border-t border-[#E6E5E0]">
                <button
                  type="button"
                  onClick={handleDemoLogin}
                  className="w-full py-2.5 px-3 rounded-xl bg-[#EEE7DC] hover:bg-[#e4dcce] text-[#26251E] text-xs font-medium flex items-center justify-center gap-2 transition-colors"
                >
                  <Sparkles className="w-3.5 h-3.5 text-[#C08532]" />
                  Enter as Guest Analyst
                </button>
              </div>
            </div>

            {/* Right Column: Form */}
            <div className="col-span-1 md:col-span-7 p-8 sm:p-10 flex flex-col justify-center">
              <div className="w-full space-y-6">
                {/* Header & Tabs */}
                <div className="flex items-center justify-between border-b border-[#E6E5E0] pb-4">
                  <div>
                    <h2 className="text-xl font-medium text-[#26251E] tracking-tight">
                      {mode === 'signin' ? 'Sign in to FinTrace' : 'Create an Account'}
                    </h2>
                    <p className="text-xs text-[#8A8880] mt-0.5">
                      {mode === 'signin'
                        ? 'Access institutional financial disclosure workspace'
                        : 'Begin structured research across corporate filings'}
                    </p>
                  </div>

                  <div className="flex items-center bg-[#F2F1ED] p-1 rounded-lg border border-[#E6E5E0] text-xs">
                    <button
                      type="button"
                      onClick={() => {
                        setMode('signin');
                        setError(null);
                      }}
                      className={`px-3 py-1 rounded-md transition-colors ${
                        mode === 'signin'
                          ? 'bg-[#FFFFFF] text-[#26251E] font-medium shadow-xs'
                          : 'text-[#8A8880] hover:text-[#26251E]'
                      }`}
                    >
                      Sign In
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setMode('signup');
                        setError(null);
                      }}
                      className={`px-3 py-1 rounded-md transition-colors ${
                        mode === 'signup'
                          ? 'bg-[#FFFFFF] text-[#26251E] font-medium shadow-xs'
                          : 'text-[#8A8880] hover:text-[#26251E]'
                      }`}
                    >
                      Register
                    </button>
                  </div>
                </div>

                {/* Error Banner */}
                {error && (
                  <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs">
                    {error}
                  </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                  {mode === 'signup' && (
                    <div>
                      <label className="block text-xs font-mono text-[#8A8880] mb-1.5 uppercase">
                        Full Name
                      </label>
                      <input
                        type="text"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="e.g. Anand Sharma"
                        className="w-full bg-[#FFFFFF] border border-[#E6E5E0] focus:border-[#C08532] rounded-xl px-3.5 py-2.5 text-xs text-[#26251E] placeholder-[#8A8880]/60 focus:outline-none"
                      />
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-mono text-[#8A8880] mb-1.5 uppercase">
                      Institutional Email
                    </label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="analyst@institution.com"
                      className="w-full bg-[#FFFFFF] border border-[#E6E5E0] focus:border-[#C08532] rounded-xl px-3.5 py-2.5 text-xs text-[#26251E] placeholder-[#8A8880]/60 focus:outline-none"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="text-xs font-mono text-[#8A8880] uppercase">Password</label>
                      {mode === 'signin' && (
                        <button
                          type="button"
                          onClick={() => alert('Password reset link transmitted to registered address.')}
                          className="text-[11px] text-[#C08532] hover:underline"
                        >
                          Forgot password?
                        </button>
                      )}
                    </div>
                    <div className="relative">
                      <input
                        type={showPassword ? 'text' : 'password'}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Minimum 6 characters"
                        className="w-full bg-[#FFFFFF] border border-[#E6E5E0] focus:border-[#C08532] rounded-xl pl-3.5 pr-10 py-2.5 text-xs text-[#26251E] placeholder-[#8A8880]/60 focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8A8880] hover:text-[#26251E]"
                        aria-label="Toggle password visibility"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  {mode === 'signup' && (
                    <div>
                      <label className="block text-xs font-mono text-[#8A8880] mb-1.5 uppercase">
                        Confirm Password
                      </label>
                      <input
                        type="password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Re-enter password"
                        className="w-full bg-[#FFFFFF] border border-[#E6E5E0] focus:border-[#C08532] rounded-xl px-3.5 py-2.5 text-xs text-[#26251E] placeholder-[#8A8880]/60 focus:outline-none"
                      />
                    </div>
                  )}

                  {mode === 'signin' && (
                    <div className="flex items-center gap-2 pt-1">
                      <input
                        type="checkbox"
                        id="modal-remember"
                        checked={rememberMe}
                        onChange={(e) => setRememberMe(e.target.checked)}
                        className="rounded border-[#E6E5E0] text-[#C08532] focus:ring-0 w-3.5 h-3.5 cursor-pointer accent-[#C08532]"
                      />
                      <label htmlFor="modal-remember" className="text-xs text-[#8A8880] cursor-pointer">
                        Remember me on this device
                      </label>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-3 mt-2 rounded-xl bg-[#26251E] hover:bg-[#3d3b32] text-white font-medium text-xs tracking-wider uppercase transition-all shadow-sm flex items-center justify-center gap-2 active:scale-98"
                  >
                    {loading ? (
                      <span>Verifying...</span>
                    ) : mode === 'signin' ? (
                      <>
                        Sign In to Workspace <ArrowRight className="w-3.5 h-3.5 text-[#C08532]" />
                      </>
                    ) : (
                      <>
                        Create Account <ArrowRight className="w-3.5 h-3.5 text-[#C08532]" />
                      </>
                    )}
                  </button>
                </form>

                {/* Mobile Quick Guest Entry */}
                <div className="md:hidden pt-4 border-t border-[#E6E5E0]">
                  <button
                    type="button"
                    onClick={handleDemoLogin}
                    className="w-full py-2.5 rounded-xl bg-[#EEE7DC] text-[#26251E] text-xs font-medium flex items-center justify-center gap-2"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-[#C08532]" />
                    Continue as Guest Analyst
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Search,
  FileText,
  ShieldCheck,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  Menu,
  X,
  Building2,
  Calendar,
  FileCheck,
  Database,
  SlidersHorizontal,
  Compass,
  Briefcase,
} from 'lucide-react';
import { SearchResultItem } from '../types';
import { FALLBACK_RESULTS } from '../services/api';

interface LandingPageProps {
  onOpenAuth: (mode: 'signin' | 'signup') => void;
  onEnterWorkspace: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  onOpenAuth,
  onEnterWorkspace,
}) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Hero search bar preview state
  const [heroQuery, setHeroQuery] = useState('Identify changes in operating expenses across reporting periods.');
  const [heroCompany, setHeroCompany] = useState('ALL');
  const [heroPeriod, setHeroPeriod] = useState('ALL');
  const [heroResults, setHeroResults] = useState<SearchResultItem[]>(FALLBACK_RESULTS);

  // Workflow active step
  const [activeWorkflowStep, setActiveWorkflowStep] = useState<1 | 2 | 3>(1);

  // Showcase state
  const [selectedShowcaseResult, setSelectedShowcaseResult] = useState<SearchResultItem>(FALLBACK_RESULTS[1]);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleHeroSearch = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const filtered = FALLBACK_RESULTS.filter((item) => {
      const matchCompany = heroCompany === 'ALL' || item.companySymbol === heroCompany;
      const matchPeriod = heroPeriod === 'ALL' || item.fiscalYear.includes(heroPeriod);
      return matchCompany && matchPeriod;
    });
    setHeroResults(filtered.length > 0 ? filtered : FALLBACK_RESULTS);
  };

  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
      setMobileMenuOpen(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F7F4] text-[#26251E] selection:bg-[#EEE7DC] selection:text-[#26251E]">
      {/* 1. MINIMAL HORIZONTAL NAVIGATION */}
      <nav
        className={`fixed top-0 left-0 right-0 z-40 transition-all duration-200 ${
          isScrolled
            ? 'bg-[#F7F7F4]/92 backdrop-blur-md border-b border-[#E6E5E0] py-3.5 shadow-[0_4px_20px_-4px_rgba(38,37,30,0.04)]'
            : 'bg-transparent border-b border-transparent py-5'
        }`}
      >
        <div className="max-w-7xl mx-auto px-6 sm:px-8 flex items-center justify-between">
          {/* Official Brand Logo */}
          <button
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="flex items-center gap-2.5 text-left group cursor-pointer"
          >
            <img
              src="/media/fintrace-logo.jpg"
              alt="FinTrace"
              className="h-10 sm:h-11 w-auto object-contain mix-blend-multiply transition-transform duration-200 group-hover:scale-105"
            />
          </button>

          {/* Center Navigation Links */}
          <div className="hidden md:flex items-center gap-8 text-[13px] font-medium text-[#8A8880]">
            <button onClick={() => scrollTo('capabilities')} className="hover:text-[#26251E] transition-colors">
              Product
            </button>
            <button onClick={() => scrollTo('about')} className="hover:text-[#26251E] transition-colors">
              About
            </button>
            <button onClick={() => scrollTo('workflow')} className="hover:text-[#26251E] transition-colors">
              Research
            </button>
            <button onClick={() => scrollTo('sources')} className="hover:text-[#26251E] transition-colors">
              Sources
            </button>
          </div>

          {/* Right Action Links */}
          <div className="hidden md:flex items-center gap-4">
            <button
              onClick={() => onOpenAuth('signin')}
              className="text-[13px] font-medium text-[#8A8880] hover:text-[#26251E] transition-colors px-2 py-1"
            >
              Sign in
            </button>
            <button
              onClick={() => onOpenAuth('signup')}
              className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#FFFFFF] bg-[#26251E] hover:bg-[#3d3b32] transition-colors px-3.5 py-1.5 rounded-full shadow-xs"
            >
              Get started
              <ArrowRight className="w-3.5 h-3.5 text-[#C08532]" />
            </button>
          </div>

          {/* Mobile Menu Toggle */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 text-[#8A8880] hover:text-[#26251E] focus:outline-none"
            aria-label="Toggle navigation"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </nav>

      {/* Mobile Menu Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.15 }}
            className="fixed inset-0 z-30 bg-[#F7F7F4]/98 backdrop-blur-xl flex flex-col justify-between pt-24 pb-10 px-8 md:hidden"
          >
            <div className="flex flex-col gap-5 text-lg font-medium text-[#26251E]">
              <button onClick={() => scrollTo('capabilities')} className="text-left py-2 border-b border-[#E6E5E0]">
                Product
              </button>
              <button onClick={() => scrollTo('about')} className="text-left py-2 border-b border-[#E6E5E0]">
                About
              </button>
              <button onClick={() => scrollTo('workflow')} className="text-left py-2 border-b border-[#E6E5E0]">
                Research
              </button>
              <button onClick={() => scrollTo('sources')} className="text-left py-2 border-b border-[#E6E5E0]">
                Sources
              </button>
            </div>

            <div className="flex flex-col gap-3 pt-6">
              <button
                onClick={() => onOpenAuth('signin')}
                className="w-full py-3 rounded-xl border border-[#E6E5E0] text-sm font-medium text-[#26251E]"
              >
                Sign in
              </button>
              <button
                onClick={() => onOpenAuth('signup')}
                className="w-full py-3 rounded-xl bg-[#26251E] text-white text-sm font-medium flex items-center justify-center gap-2"
              >
                Get started <ArrowRight className="w-4 h-4 text-[#C08532]" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* SECTION A: HERO */}
      <section className="relative pt-32 pb-24 lg:pt-36 lg:pb-32 overflow-hidden bg-painterly-landscape">
        <div className="max-w-7xl mx-auto px-6 sm:px-8">
          <div className="max-w-3xl mx-auto text-center space-y-4 mb-14">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EEE7DC] text-[11px] font-mono tracking-widest text-[#C08532] uppercase"
            >
              FINANCIAL INTELLIGENCE / INDIA
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="text-4xl sm:text-5xl lg:text-6xl font-normal text-[#26251E] font-serif-editorial leading-[1.08] tracking-tight"
            >
              Find the evidence <br />
              <span className="italic font-serif-editorial text-[#C08532]">behind every number.</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="text-base sm:text-lg text-[#8A8880] max-w-xl mx-auto leading-relaxed"
            >
              Search corporate disclosures, uncover financial insights across reporting periods and trace every research finding back to its original source.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="flex flex-wrap items-center justify-center gap-3 pt-2"
            >
              <button
                onClick={onEnterWorkspace}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#26251E] hover:bg-[#3d3b32] text-white font-medium text-xs sm:text-sm transition-all shadow-sm active:scale-98"
              >
                Explore FinTrace
                <ArrowRight className="w-3.5 h-3.5 text-[#C08532]" />
              </button>

              <button
                onClick={() => scrollTo('workflow')}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#FFFFFF] hover:bg-[#F2F1ED] border border-[#E6E5E0] text-[#26251E] font-medium text-xs sm:text-sm transition-colors"
              >
                See how it works
              </button>
            </motion.div>
          </div>

          {/* Floating Product Preview Window */}
          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.35 }}
            className="relative max-w-5xl mx-auto"
          >
            <div className="absolute inset-0 bg-stone-300/40 rounded-2xl filter blur-2xl -z-10 translate-y-6 transform scale-95" />

            <div className="rounded-2xl bg-[#FFFFFF] border border-[#E6E5E0] shadow-[0_25px_60px_-15px_rgba(38,37,30,0.08)] overflow-hidden">
              <div className="px-6 py-3.5 bg-[#F2F1ED]/80 border-b border-[#E6E5E0] flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#E6E5E0]" />
                    <span className="w-2.5 h-2.5 rounded-full bg-[#E6E5E0]" />
                    <span className="w-2.5 h-2.5 rounded-full bg-[#E6E5E0]" />
                  </div>
                  <span className="text-xs font-mono text-[#8A8880] tracking-wider uppercase pl-2 border-l border-[#E6E5E0]">
                    FINTRACE RESEARCH TERMINAL
                  </span>
                </div>
                <div className="flex items-center gap-1.5 text-xs font-mono text-[#34785C]">
                  <span className="w-2 h-2 rounded-full bg-[#34785C]" />
                  INDEX ACTIVE · PERIOD-AWARE
                </div>
              </div>

              {/* Terminal search bar */}
              <div className="p-6 border-b border-[#E6E5E0] bg-[#FFFFFF] space-y-4">
                <form onSubmit={handleHeroSearch} className="relative">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8A8880]" />
                  <input
                    type="text"
                    value={heroQuery}
                    onChange={(e) => setHeroQuery(e.target.value)}
                    placeholder="Search corporate disclosures, management discussion, notes..."
                    className="w-full bg-[#F2F1ED]/60 border border-[#E6E5E0] focus:border-[#C08532] focus:bg-[#FFFFFF] rounded-xl pl-11 pr-24 py-3 text-xs sm:text-sm text-[#26251E] placeholder-[#8A8880] focus:outline-none transition-all"
                  />
                  <button
                    type="submit"
                    className="absolute right-2 top-1/2 -translate-y-1/2 px-4 py-1.5 bg-[#26251E] hover:bg-[#3d3b32] text-white text-xs font-medium rounded-lg transition-colors"
                  >
                    Search
                  </button>
                </form>

                {/* Filter Controls Row */}
                <div className="flex flex-wrap items-center gap-2.5 text-xs">
                  <div className="flex items-center gap-1.5 bg-[#F2F1ED] px-3 py-1.5 rounded-lg border border-[#E6E5E0] text-[#26251E]">
                    <Building2 className="w-3.5 h-3.5 text-[#C08532]" />
                    <select
                      value={heroCompany}
                      onChange={(e) => {
                        setHeroCompany(e.target.value);
                        handleHeroSearch();
                      }}
                      className="bg-transparent focus:outline-none cursor-pointer text-xs"
                    >
                      <option value="ALL">All Indian Listed Equities (2,600+)</option>
                      <option value="TATAMOTORS">Tata Motors Limited</option>
                      <option value="TCS">Tata Consultancy Services</option>
                      <option value="INFY">Infosys Limited</option>
                      <option value="RELIANCE">Reliance Industries</option>
                    </select>
                  </div>

                  <div className="flex items-center gap-1.5 bg-[#F2F1ED] px-3 py-1.5 rounded-lg border border-[#E6E5E0] text-[#26251E]">
                    <Calendar className="w-3.5 h-3.5 text-[#34785C]" />
                    <select
                      value={heroPeriod}
                      onChange={(e) => {
                        setHeroPeriod(e.target.value);
                        handleHeroSearch();
                      }}
                      className="bg-transparent focus:outline-none cursor-pointer text-xs"
                    >
                      <option value="ALL">All Reporting Periods</option>
                      <option value="Q3 FY24">Q3 FY24</option>
                      <option value="FY2023-24">FY2023-24 (Annual)</option>
                    </select>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setHeroQuery('Automotive net debt deleveraging and free cash flow');
                      setHeroCompany('TATAMOTORS');
                      handleHeroSearch();
                    }}
                    className="text-xs text-[#8A8880] hover:text-[#C08532] transition-colors ml-auto flex items-center gap-1 px-2.5 py-1 rounded-md hover:bg-[#EEE7DC]"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-[#C08532]" />
                    Try sample inquiry
                  </button>
                </div>
              </div>

              {/* Results Stream */}
              <div className="p-6 space-y-3.5 bg-[#FAF9F6] max-h-[340px] overflow-y-auto no-scrollbar">
                {heroResults.slice(0, 3).map((item) => (
                  <div
                    key={item.docId}
                    onClick={onEnterWorkspace}
                    className="p-4 rounded-xl bg-[#FFFFFF] border border-[#E6E5E0] hover:border-[#C08532]/60 hover:shadow-xs transition-all text-left cursor-pointer group"
                  >
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-[#26251E]">
                          {item.companyName}
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-[#EEE7DC] text-[#C08532] font-mono text-[10px]">
                          {item.fiscalYear}
                        </span>
                      </div>
                      <div className="font-mono text-[11px] text-[#34785C]">
                        Score: {item.score.toFixed(2)}
                      </div>
                    </div>

                    <div className="text-xs font-medium text-[#26251E] mb-1 group-hover:text-[#C08532] transition-colors">
                      {item.sectionTitle}
                    </div>

                    <p className="text-xs text-[#8A8880] leading-relaxed line-clamp-2">
                      {item.snippet}
                    </p>

                    <div className="flex items-center justify-between mt-3 pt-2.5 border-t border-[#E6E5E0] text-[10px] font-mono text-[#8A8880]">
                      <span className="flex items-center gap-1">
                        <FileCheck className="w-3 h-3 text-[#34785C]" />
                        Section #{item.sectionNumber} &middot; SHA-256: {item.sha256Hash.substring(0, 12)}...
                      </span>
                      <span className="text-[#C08532] font-sans font-medium flex items-center gap-0.5">
                        Open in research workspace &rarr;
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* SECTION B: RESEARCH ECOSYSTEM */}
      <section id="sources" className="py-16 bg-[#FFFFFF] border-t border-[#E6E5E0]">
        <div className="max-w-7xl mx-auto px-6 sm:px-8">
          <div className="text-center space-y-2 mb-10">
            <span className="text-[11px] font-mono text-[#C08532] uppercase tracking-wider">
              DOCUMENTARY ECOSYSTEM
            </span>
            <p className="text-xs sm:text-sm text-[#8A8880] max-w-lg mx-auto">
              Public regulatory filing repositories and disclosure frameworks indexed in the FinTrace retrieval engine:
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="p-5 rounded-xl bg-[#F7F7F4] border border-[#E6E5E0] text-center space-y-1">
              <div className="text-xs font-mono font-semibold text-[#26251E]">NSE INDIA</div>
              <div className="text-[11px] text-[#8A8880]">National Stock Exchange Filings</div>
            </div>
            <div className="p-5 rounded-xl bg-[#F7F7F4] border border-[#E6E5E0] text-center space-y-1">
              <div className="text-xs font-mono font-semibold text-[#26251E]">BSE INDIA</div>
              <div className="text-[11px] text-[#8A8880]">Bombay Stock Exchange Disclosures</div>
            </div>
            <div className="p-5 rounded-xl bg-[#F7F7F4] border border-[#E6E5E0] text-center space-y-1">
              <div className="text-xs font-mono font-semibold text-[#26251E]">SEBI DISCLOSURES</div>
              <div className="text-[11px] text-[#8A8880]">LODR Regulatory Submissions</div>
            </div>
            <div className="p-5 rounded-xl bg-[#F7F7F4] border border-[#E6E5E0] text-center space-y-1">
              <div className="text-xs font-mono font-semibold text-[#26251E]">MCA STATUTORY</div>
              <div className="text-[11px] text-[#8A8880]">Ministry of Corporate Affairs Filings</div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION C: ABOUT FINTRACE */}
      <section id="about" className="py-24 bg-[#F7F7F4] border-t border-[#E6E5E0]">
        <div className="max-w-7xl mx-auto px-6 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-6 space-y-5">
              <span className="text-xs font-mono tracking-widest text-[#C08532] uppercase">
                ABOUT FINTRACE
              </span>
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-normal text-[#26251E] font-serif-editorial leading-tight">
                Corporate disclosures are vast. <br />
                Finding truth shouldn't be.
              </h2>
              <p className="text-sm text-[#8A8880] leading-relaxed">
                Indian listed companies publish thousands of statutory filings each quarter: financial statements, board resolutions, auditor qualifications, management discussions, and investor presentations.
              </p>
              <p className="text-sm text-[#8A8880] leading-relaxed">
                Traditional keyword search fails across inconsistent document formats and temporal restatements. FinTrace indexes corporate filings into structured, period-aware evidence chunks, ranking sections with deterministic Okapi BM25 and ensuring bit-for-bit cryptographic SHA-256 traceability.
              </p>
              <div className="pt-2">
                <button
                  onClick={onEnterWorkspace}
                  className="inline-flex items-center gap-2 text-xs font-medium text-[#26251E] hover:text-[#C08532] transition-colors"
                >
                  Enter research workspace &rarr;
                </button>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="p-8 rounded-2xl bg-[#FFFFFF] border border-[#E6E5E0] shadow-sm space-y-6">
                <div className="border-b border-[#E6E5E0] pb-4">
                  <span className="text-[10px] font-mono text-[#C08532] uppercase">THE INVESTIGATION REALITY</span>
                  <h3 className="text-base font-semibold text-[#26251E] mt-1">Why traditional disclosure search breaks</h3>
                </div>
                <div className="space-y-4 text-xs text-[#8A8880]">
                  <div className="flex items-start gap-3">
                    <span className="w-5 h-5 rounded bg-[#EEE7DC] text-[#C08532] flex items-center justify-center shrink-0 font-mono text-[10px]">1</span>
                    <p><strong className="text-[#26251E]">Information Silos:</strong> Crucial covenants and footnotes are buried in 400-page statutory PDFs without unified query indexing.</p>
                  </div>
                  <div className="flex items-start gap-3">
                    <span className="w-5 h-5 rounded bg-[#EEE7DC] text-[#C08532] flex items-center justify-center shrink-0 font-mono text-[10px]">2</span>
                    <p><strong className="text-[#26251E]">Temporal Drift:</strong> Restated figures, non-standard fiscal calendars, and accounting reclassifications obscure trends.</p>
                  </div>
                  <div className="flex items-start gap-3">
                    <span className="w-5 h-5 rounded bg-[#EEE7DC] text-[#C08532] flex items-center justify-center shrink-0 font-mono text-[10px]">3</span>
                    <p><strong className="text-[#26251E]">Lack of Source Provenance:</strong> Unsubstantiated summaries cannot be audited or cited in institutional research notes.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION D: PRODUCT CAPABILITIES */}
      <section id="capabilities" className="py-24 bg-[#FFFFFF] border-t border-[#E6E5E0]">
        <div className="max-w-7xl mx-auto px-6 sm:px-8">
          <div className="max-w-3xl space-y-4 mb-16">
            <span className="text-xs font-mono tracking-widest text-[#C08532] uppercase">
              PRODUCT CAPABILITIES
            </span>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-normal text-[#26251E] font-serif-editorial leading-tight">
              Engineered for disclosure intelligence.
            </h2>
            <p className="text-sm sm:text-base text-[#8A8880] leading-relaxed">
              Every component of FinTrace is built to deliver fast, deterministic, and verifiable retrieval across Indian corporate documents.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="p-8 rounded-2xl bg-[#F7F7F4] border border-[#E6E5E0] space-y-4">
              <div className="w-10 h-10 rounded-xl bg-[#FFFFFF] border border-[#E6E5E0] flex items-center justify-center text-[#C08532]">
                <Search className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-medium text-[#26251E]">Intelligent Disclosure Search</h3>
              <p className="text-xs sm:text-sm text-[#8A8880] leading-relaxed">
                Query corporate disclosures using conversational or financial keyword inquiries. Target specific entities by CIN or ticker.
              </p>
            </div>

            <div className="p-8 rounded-2xl bg-[#F7F7F4] border border-[#E6E5E0] space-y-4">
              <div className="w-10 h-10 rounded-xl bg-[#FFFFFF] border border-[#E6E5E0] flex items-center justify-center text-[#34785C]">
                <Calendar className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-medium text-[#26251E]">Period-Aware Retrieval</h3>
              <p className="text-xs sm:text-sm text-[#8A8880] leading-relaxed">
                Filter findings across quarterly results and annual reports. Observe how metrics evolve from Q1 through annual consolidation.
              </p>
            </div>

            <div className="p-8 rounded-2xl bg-[#F7F7F4] border border-[#E6E5E0] space-y-4">
              <div className="w-10 h-10 rounded-xl bg-[#FFFFFF] border border-[#E6E5E0] flex items-center justify-center text-[#C08532]">
                <SlidersHorizontal className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-medium text-[#26251E]">BM25-Ranked Findings</h3>
              <p className="text-xs sm:text-sm text-[#8A8880] leading-relaxed">
                Custom inverted index posting lists score sections via Okapi BM25 and Top-K min-heap priority queues for exact relevance.
              </p>
            </div>

            <div className="p-8 rounded-2xl bg-[#F7F7F4] border border-[#E6E5E0] space-y-4">
              <div className="w-10 h-10 rounded-xl bg-[#FFFFFF] border border-[#E6E5E0] flex items-center justify-center text-[#34785C]">
                <FileText className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-medium text-[#26251E]">Evidence Excerpts &amp; Citations</h3>
              <p className="text-xs sm:text-sm text-[#8A8880] leading-relaxed">
                Inspect exact source document sections, page numbers, and filing timestamps rather than synthetic unverified conclusions.
              </p>
            </div>

            <div className="p-8 rounded-2xl bg-[#F7F7F4] border border-[#E6E5E0] space-y-4">
              <div className="w-10 h-10 rounded-xl bg-[#FFFFFF] border border-[#E6E5E0] flex items-center justify-center text-[#C08532]">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-medium text-[#26251E]">Cryptographic SHA-256 Provenance</h3>
              <p className="text-xs sm:text-sm text-[#8A8880] leading-relaxed">
                Every extracted document chunk carries a persistent SHA-256 hash verifying that source text remains unaltered.
              </p>
            </div>

            <div className="p-8 rounded-2xl bg-[#F7F7F4] border border-[#E6E5E0] space-y-4">
              <div className="w-10 h-10 rounded-xl bg-[#FFFFFF] border border-[#E6E5E0] flex items-center justify-center text-[#34785C]">
                <Database className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-medium text-[#26251E]">PostgreSQL Data Persistence</h3>
              <p className="text-xs sm:text-sm text-[#8A8880] leading-relaxed">
                Relational schemas store companies, filings, and document sections with normalized indices for sub-50ms query access.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION E: PRODUCT SHOWCASE */}
      <section className="py-24 bg-[#F2F1ED] border-t border-[#E6E5E0]">
        <div className="max-w-7xl mx-auto px-6 sm:px-8">
          <div className="max-w-3xl space-y-4 mb-14">
            <span className="text-xs font-mono tracking-widest text-[#C08532] uppercase">
              PRODUCT SHOWCASE
            </span>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-normal text-[#26251E] font-serif-editorial leading-tight">
              Research without losing the source.
            </h2>
            <p className="text-sm sm:text-base text-[#8A8880] leading-relaxed">
              A detailed preview of the FinTrace investigation console. Click any item to inspect its verified excerpt and statutory filing metadata.
            </p>
          </div>

          <div className="rounded-2xl bg-[#FFFFFF] border border-[#E6E5E0] shadow-[0_20px_50px_-15px_rgba(38,37,30,0.08)] overflow-hidden">
            <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[460px]">
              {/* Left results list */}
              <div className="lg:col-span-5 border-r border-[#E6E5E0] p-4 space-y-2.5 max-h-[500px] overflow-y-auto no-scrollbar bg-[#F7F7F4]/40">
                <div className="text-[11px] font-mono text-[#8A8880] uppercase px-2 py-1 flex items-center justify-between">
                  <span>Indexed Findings ({FALLBACK_RESULTS.length})</span>
                  <span className="text-[#C08532]">Okapi BM25</span>
                </div>

                {FALLBACK_RESULTS.map((item) => {
                  const isSelected = selectedShowcaseResult.docId === item.docId;
                  return (
                    <div
                      key={item.docId}
                      onClick={() => setSelectedShowcaseResult(item)}
                      className={`p-4 rounded-xl cursor-pointer transition-all border ${
                        isSelected
                          ? 'bg-[#FFFFFF] border-[#C08532] shadow-xs ring-1 ring-[#C08532]/20'
                          : 'bg-[#FFFFFF] border-[#E6E5E0] hover:border-[#8A8880]/50'
                      }`}
                    >
                      <div className="flex items-center justify-between text-xs mb-1.5">
                        <span className="font-semibold text-[#26251E] truncate max-w-[200px]">
                          {item.companyName}
                        </span>
                        <span className="font-mono text-[10px] text-[#34785C]">
                          Score: {item.score.toFixed(2)}
                        </span>
                      </div>
                      <div className="text-xs text-[#C08532] font-medium mb-1">
                        {item.sectionTitle}
                      </div>
                      <p className="text-[11px] text-[#8A8880] line-clamp-2 leading-relaxed">
                        {item.snippet}
                      </p>
                    </div>
                  );
                })}
              </div>

              {/* Right document inspection view */}
              <div className="lg:col-span-7 p-8 flex flex-col justify-between bg-[#FFFFFF]">
                <div className="space-y-6">
                  <div className="border-b border-[#E6E5E0] pb-4 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="px-2.5 py-1 rounded bg-[#EEE7DC] text-[10px] font-mono text-[#C08532] font-medium">
                        {selectedShowcaseResult.companySymbol} &middot; {selectedShowcaseResult.fiscalYear}
                      </span>
                      <span className="text-xs font-mono text-[#34785C] flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Verified Source Section
                      </span>
                    </div>
                    <h3 className="text-base font-semibold text-[#26251E]">
                      {selectedShowcaseResult.filingTitle}
                    </h3>
                    <div className="text-xs text-[#8A8880]">
                      Section: <strong className="text-[#26251E]">{selectedShowcaseResult.sectionTitle}</strong> (Section #{selectedShowcaseResult.sectionNumber})
                    </div>
                  </div>

                  <div className="p-5 rounded-xl bg-[#F7F7F4] border border-[#E6E5E0] space-y-2.5">
                    <div className="text-[10px] font-mono text-[#8A8880] uppercase tracking-wider flex items-center gap-1.5">
                      <FileText className="w-3.5 h-3.5 text-[#C08532]" />
                      EXTRACTED EVIDENCE PARAGRAPH
                    </div>
                    <p className="text-xs sm:text-sm text-[#26251E] leading-relaxed">
                      "{selectedShowcaseResult.snippet}"
                    </p>
                  </div>

                  <div className="p-4 rounded-xl bg-[#F2F1ED] border border-[#E6E5E0] space-y-1">
                    <div className="text-[10px] font-mono text-[#8A8880] uppercase">
                      CRYPTOGRAPHIC EVIDENCE HASH (SHA-256)
                    </div>
                    <div className="text-xs font-mono text-[#34785C] break-all select-all">
                      {selectedShowcaseResult.sha256Hash}
                    </div>
                  </div>
                </div>

                <div className="pt-6 border-t border-[#E6E5E0] flex items-center justify-between text-xs text-[#8A8880]">
                  <span>Publication: <strong className="text-[#26251E]">{selectedShowcaseResult.publicationDate}</strong></span>
                  <button
                    onClick={onEnterWorkspace}
                    className="text-[#C08532] font-medium flex items-center gap-1 hover:underline"
                  >
                    Open in research workspace &rarr;
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION F: HOW IT WORKS */}
      <section id="workflow" className="py-24 bg-[#FFFFFF] border-t border-[#E6E5E0]">
        <div className="max-w-7xl mx-auto px-6 sm:px-8">
          <div className="max-w-3xl space-y-4 mb-16">
            <span className="text-xs font-mono tracking-widest text-[#C08532] uppercase">
              HOW IT WORKS
            </span>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-normal text-[#26251E] font-serif-editorial leading-tight">
              Search &rarr; Retrieve &rarr; Verify.
            </h2>
            <p className="text-sm sm:text-base text-[#8A8880] leading-relaxed">
              Three clear stages designed to eliminate guesswork and replace brute-force document review with precise evidence retrieval.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div
              onClick={() => setActiveWorkflowStep(1)}
              className={`p-8 rounded-2xl bg-[#F7F7F4] border transition-all cursor-pointer ${
                activeWorkflowStep === 1
                  ? 'border-[#C08532] shadow-sm ring-1 ring-[#C08532]/20'
                  : 'border-[#E6E5E0]'
              }`}
            >
              <div className="text-2xl font-mono font-bold text-[#C08532] mb-4">01</div>
              <h3 className="text-xl font-medium text-[#26251E] mb-2">Search</h3>
              <p className="text-xs sm:text-sm text-[#8A8880] leading-relaxed mb-6">
                Explore corporate disclosures using meaningful research queries bounded by entity and reporting period.
              </p>
              <div className="p-3 rounded-xl bg-[#FFFFFF] border border-[#E6E5E0] text-xs font-mono text-[#26251E]">
                <div className="text-[10px] text-[#8A8880] mb-0.5">SEARCH PARAMETER</div>
                "capital expenditure 5G network rollout"
              </div>
            </div>

            <div
              onClick={() => setActiveWorkflowStep(2)}
              className={`p-8 rounded-2xl bg-[#F7F7F4] border transition-all cursor-pointer ${
                activeWorkflowStep === 2
                  ? 'border-[#34785C] shadow-sm ring-1 ring-[#34785C]/20'
                  : 'border-[#E6E5E0]'
              }`}
            >
              <div className="text-2xl font-mono font-bold text-[#34785C] mb-4">02</div>
              <h3 className="text-xl font-medium text-[#26251E] mb-2">Retrieve</h3>
              <p className="text-xs sm:text-sm text-[#8A8880] leading-relaxed mb-6">
                Score and rank relevant document sections using custom inverted index posting lists and Okapi BM25 scoring.
              </p>
              <div className="p-3 rounded-xl bg-[#FFFFFF] border border-[#E6E5E0] text-xs font-mono text-[#34785C]">
                <div className="text-[10px] text-[#8A8880] mb-0.5">RANKING METRIC</div>
                BM25 Okapi &middot; Top-K Min-Heap
              </div>
            </div>

            <div
              onClick={() => setActiveWorkflowStep(3)}
              className={`p-8 rounded-2xl bg-[#F7F7F4] border transition-all cursor-pointer ${
                activeWorkflowStep === 3
                  ? 'border-[#C08532] shadow-sm ring-1 ring-[#C08532]/20'
                  : 'border-[#E6E5E0]'
              }`}
            >
              <div className="text-2xl font-mono font-bold text-[#C08532] mb-4">03</div>
              <h3 className="text-xl font-medium text-[#26251E] mb-2">Verify</h3>
              <p className="text-xs sm:text-sm text-[#8A8880] leading-relaxed mb-6">
                Inspect supporting excerpts and trace findings directly to their original statutory source documents.
              </p>
              <div className="p-3 rounded-xl bg-[#FFFFFF] border border-[#E6E5E0] text-xs font-mono text-[#26251E]">
                <div className="text-[10px] text-[#8A8880] mb-0.5">PROVENANCE VALIDATION</div>
                SHA-256 Provenance &middot; Bit-for-bit exact
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION G: COMPANIES & RESEARCH USE CASES */}
      <section className="py-24 bg-[#F7F7F4] border-t border-[#E6E5E0]">
        <div className="max-w-7xl mx-auto px-6 sm:px-8">
          <div className="max-w-3xl space-y-4 mb-14">
            <span className="text-xs font-mono tracking-widest text-[#C08532] uppercase">
              USE CASES &amp; COVERAGE
            </span>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-normal text-[#26251E] font-serif-editorial leading-tight">
              Designed for disclosure research workflows.
            </h2>
            <p className="text-sm sm:text-base text-[#8A8880] leading-relaxed">
              FinTrace supports financial researchers, credit analysts, and corporate investigators analyzing Indian listed entities.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="p-8 rounded-2xl bg-[#FFFFFF] border border-[#E6E5E0] space-y-3">
              <div className="w-8 h-8 rounded-lg bg-[#EEE7DC] text-[#C08532] flex items-center justify-center">
                <Briefcase className="w-4 h-4" />
              </div>
              <h3 className="text-base font-semibold text-[#26251E]">Equity &amp; Credit Research</h3>
              <p className="text-xs sm:text-sm text-[#8A8880] leading-relaxed">
                Investigate debt deleveraging, cash flow conversion, and margin resilience across quarterly and annual reporting periods.
              </p>
            </div>

            <div className="p-8 rounded-2xl bg-[#FFFFFF] border border-[#E6E5E0] space-y-3">
              <div className="w-8 h-8 rounded-lg bg-[#EEE7DC] text-[#34785C] flex items-center justify-center">
                <FileCheck className="w-4 h-4" />
              </div>
              <h3 className="text-base font-semibold text-[#26251E]">Regulatory &amp; Compliance</h3>
              <p className="text-xs sm:text-sm text-[#8A8880] leading-relaxed">
                Verify audit notes, related-party disclosures, contingent liabilities, and executive compensation disclosures against filing records.
              </p>
            </div>

            <div className="p-8 rounded-2xl bg-[#FFFFFF] border border-[#E6E5E0] space-y-3">
              <div className="w-8 h-8 rounded-lg bg-[#EEE7DC] text-[#C08532] flex items-center justify-center">
                <Compass className="w-4 h-4" />
              </div>
              <h3 className="text-base font-semibold text-[#26251E]">Competitive Intelligence</h3>
              <p className="text-xs sm:text-sm text-[#8A8880] leading-relaxed">
                Track how industry peers formulate capital expenditure, AI infrastructure investments, and strategic order book disclosures.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION H: FINAL CTA */}
      <section className="py-28 bg-[#FFFFFF] border-t border-[#E6E5E0] text-center">
        <div className="max-w-4xl mx-auto px-6 space-y-6">
          <span className="text-xs font-mono tracking-widest text-[#C08532] uppercase">
            COMMENCE RESEARCH
          </span>
          <h2 className="text-4xl sm:text-5xl lg:text-6xl font-normal text-[#26251E] font-serif-editorial leading-tight">
            Make financial research more precise.
          </h2>
          <p className="text-base text-[#8A8880] max-w-xl mx-auto leading-relaxed">
            Explore a smarter way to search corporate disclosures and discover supporting evidence.
          </p>
          <div className="pt-2">
            <button
              onClick={() => onOpenAuth('signup')}
              className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full bg-[#26251E] hover:bg-[#3d3b32] text-white font-medium text-sm transition-all shadow-sm active:scale-98"
            >
              Get started
              <ArrowRight className="w-4 h-4 text-[#C08532]" />
            </button>
          </div>
        </div>
      </section>

      {/* SECTION I: FOOTER */}
      <footer className="py-16 bg-[#F7F7F4] border-t border-[#E6E5E0] text-xs text-[#8A8880]">
        <div className="max-w-7xl mx-auto px-6 sm:px-8">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-[#E6E5E0]">
            <div className="md:col-span-5 space-y-3">
              <div className="flex items-center gap-2">
                <img
                  src="/media/fintrace-logo.jpg"
                  alt="FinTrace"
                  className="h-9 w-auto object-contain mix-blend-multiply"
                />
              </div>
              <p className="text-xs text-[#8A8880] leading-relaxed max-w-sm">
                Financial Intelligence, Temporal Analysis &amp; Evidence Graph. Institutional disclosure search and deterministic provenance for Indian listed companies.
              </p>
            </div>

            <div className="md:col-span-3 space-y-2">
              <div className="text-[11px] font-mono text-[#26251E] uppercase tracking-wider mb-3">
                PRODUCT &amp; RESEARCH
              </div>
              <ul className="space-y-2 text-xs">
                <li><button onClick={() => scrollTo('about')} className="hover:text-[#26251E] transition-colors">About FinTrace</button></li>
                <li><button onClick={() => scrollTo('capabilities')} className="hover:text-[#26251E] transition-colors">Product Capabilities</button></li>
                <li><button onClick={() => scrollTo('workflow')} className="hover:text-[#26251E] transition-colors">Research Workflow</button></li>
                <li><button onClick={() => scrollTo('sources')} className="hover:text-[#26251E] transition-colors">Document Ecosystem</button></li>
              </ul>
            </div>

            <div className="md:col-span-4 space-y-2">
              <div className="text-[11px] font-mono text-[#26251E] uppercase tracking-wider mb-3">
                SOURCES &amp; METRICS
              </div>
              <ul className="space-y-2 text-xs">
                <li>National Stock Exchange of India (NSE) Filings</li>
                <li>Bombay Stock Exchange (BSE) Regulatory Disclosures</li>
                <li>Ministry of Corporate Affairs (MCA) Statutory Documents</li>
                <li>Deterministic Okapi BM25 Ranking Engine (E1)</li>
              </ul>
            </div>
          </div>

          <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#8A8880]">
            <div>
              &copy; {new Date().getFullYear()} FinTrace. All rights reserved.
            </div>
            <div className="font-mono text-[11px]">
              WARM EDITORIAL MINIMALISM &middot; DESIGNED FOR DISCLOSURE RESEARCH
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

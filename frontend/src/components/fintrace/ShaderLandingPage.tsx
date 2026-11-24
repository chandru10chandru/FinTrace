import { useState, useEffect } from 'react';
import {
  ArrowRight,
  ArrowUp,
  Menu,
  X,
  ShieldCheck,
  CheckCircle2,
  Database,
  Search
} from 'lucide-react';
import { Shader, Swirl, ChromaFlow, FlutedGlass, FilmGrain } from 'shaders/react';

interface ShaderLandingPageProps {
  onOpenAuth: (mode: 'signin' | 'signup') => void;
  onEnterWorkspace: () => void;
}

export function ShaderLandingPage({ onOpenAuth, onEnterWorkspace }: ShaderLandingPageProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mousePos, setMousePos] = useState({
    x: typeof window !== 'undefined' ? window.innerWidth * 0.65 : 800,
    y: 350
  });

  // Interactive Cursor Position Tracking for Luminous Glow across entire page
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePos({ x: e.clientX, y: e.clientY });
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  // Text Roll Button Helper
  const renderTextRoll = (text: string) => (
    <div className="flex flex-col h-[20px] overflow-hidden leading-[20px]">
      <span className="transition-transform duration-500 ease-[cubic-bezier(0.25,0.1,0.25,1)] group-hover:-translate-y-full">
        {text}
      </span>
      <span className="transition-transform duration-500 ease-[cubic-bezier(0.25,0.1,0.25,1)] group-hover:-translate-y-full">
        {text}
      </span>
    </div>
  );

  return (
    <div className="relative w-full min-h-screen bg-[#EFEFEF] text-gray-900 font-sans selection:bg-[#F26522]/20 selection:text-gray-900">
      {/* =========================================================================
          GLOBAL CONTINUOUS FULL-PAGE SHADER & CURSOR GLOW LAYER (Runs till Footer)
         ========================================================================= */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
        {/* Full-screen Animated WebGL/WebGPU Shader */}
        <Shader className="w-full h-full opacity-100">
          <Swirl colorA="#ffffff" colorB="#f0f0f0" detail={1.7} />
          <ChromaFlow
            baseColor="#ffffff"
            downColor="#ff5f03"
            leftColor="#ff5f03"
            rightColor="#ff5f03"
            upColor="#ff5f03"
            momentum={14}
            radius={3.8}
          />
          <FlutedGlass
            aberration={0.61}
            angle={31}
            frequency={8}
            highlight={0.14}
            highlightSoftness={0}
            lightAngle={-90}
            refraction={4}
            shape="rounded"
            softness={1}
            speed={0.15}
          />
          <FilmGrain strength={0.04} />
        </Shader>

        {/* Ambient Continuous Warm Orange Glow Highlights along page depth */}
        <div className="absolute top-[25%] right-[-5%] w-[800px] h-[800px] rounded-full bg-gradient-to-br from-[#ff5f03]/15 to-transparent blur-[120px] pointer-events-none" />
        <div className="absolute top-[60%] left-[-8%] w-[750px] h-[750px] rounded-full bg-gradient-to-tr from-[#ff5f03]/14 to-transparent blur-[120px] pointer-events-none" />
        <div className="absolute bottom-[2%] right-[5%] w-[700px] h-[700px] rounded-full bg-gradient-to-tl from-[#ff5f03]/16 to-transparent blur-[110px] pointer-events-none" />

        {/* Interactive Cursor-Tracking Luminous Orange Light (Visible across entire scroll depth) */}
        <div
          className="fixed w-[680px] h-[680px] -translate-x-1/2 -translate-y-1/2 rounded-full pointer-events-none transition-transform duration-75 ease-out"
          style={{
            left: `${mousePos.x}px`,
            top: `${mousePos.y}px`,
            background: 'radial-gradient(circle, rgba(255, 95, 3, 0.35) 0%, rgba(255, 120, 20, 0.18) 35%, rgba(255, 160, 50, 0.08) 60%, transparent 75%)',
            filter: 'blur(50px)',
          }}
        />
      </div>

      {/* Main Content Layers (z-10, relative over the continuous shader) */}
      <div className="relative z-10 w-full flex flex-col">
        {/* =========================================================================
            SECTION 1: HERO (Full Viewport Height)
           ========================================================================= */}
        <section className="relative h-screen min-h-[680px] w-full flex flex-col justify-between">
          {/* Navigation Bar (Ultra-Sharp & Minimal, NO clutter) */}
          <header className="w-full max-w-[1440px] mx-auto p-2 sm:p-3 pt-4 sm:pt-6">
            <nav className="bg-white/90 backdrop-blur-md rounded-full p-[5px] shadow-sm border border-black/5 flex items-center justify-between">
              {/* Left Column: FinTrace Crest & Links */}
              <div className="flex items-center gap-6 pl-1.5">
                <button
                  type="button"
                  onClick={onEnterWorkspace}
                  className="flex items-center gap-2.5 group transition-transform active:scale-95 cursor-pointer"
                >
                  <img
                    src="/media/fintrace-logo.jpg"
                    alt="FinTrace Logo"
                    className="h-10 sm:h-11 w-auto object-contain rounded mix-blend-multiply transition-transform group-hover:scale-105"
                  />
                </button>

                <div className="hidden md:flex items-center gap-6">
                  <a
                    href="#case-studies"
                    className="text-[14px] text-gray-900 hover:text-gray-500 transition-colors duration-300 font-medium"
                  >
                    Disclosures
                  </a>
                  <a
                    href="#about"
                    className="text-[14px] text-gray-900 hover:text-gray-500 transition-colors duration-300 font-medium"
                  >
                    Methodology
                  </a>
                  <button
                    type="button"
                    onClick={() => onOpenAuth('signin')}
                    className="text-[14px] text-gray-900 hover:text-gray-500 transition-colors duration-300 font-medium"
                  >
                    Coverage
                  </button>
                  <button
                    type="button"
                    onClick={onEnterWorkspace}
                    className="text-[14px] text-gray-900 hover:text-gray-500 transition-colors duration-300 font-medium"
                  >
                    Workspace
                  </button>
                </div>
              </div>

              {/* Right Column: Single Ultra-Sharp Kinetic CTA (NO Ingestion status, NO London time) */}
              <div className="hidden md:flex items-center pr-1">
                <button
                  type="button"
                  onClick={() => onOpenAuth('signin')}
                  className="bg-gray-900 hover:bg-gray-800 text-white text-[13px] font-medium rounded-full pl-5 pr-2 py-2 flex items-center gap-3 group transition-all duration-300 active:scale-95 shadow-sm"
                >
                  {renderTextRoll('Access Terminal')}
                  <div className="w-6 h-6 rounded-full bg-white text-gray-900 flex items-center justify-center transition-transform duration-500 ease-[cubic-bezier(0.25,0.1,0.25,1)] group-hover:-rotate-45">
                    <ArrowRight className="w-3.5 h-3.5" />
                  </div>
                </button>
              </div>

              {/* Mobile Menu Toggle (md:hidden) */}
              <button
                type="button"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="md:hidden w-9 h-9 bg-gray-900 text-white rounded-full flex items-center justify-center mr-1"
                aria-label="Toggle menu"
              >
                {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
              </button>
            </nav>
          </header>

          {/* Mobile Menu Overlay Sheet */}
          {mobileMenuOpen && (
            <div className="fixed inset-0 z-50 flex flex-col justify-end bg-black/60 backdrop-blur-xs">
              <div className="relative bg-white rounded-2xl mx-3 mb-3 p-6 shadow-2xl animate-in slide-in-from-bottom duration-500 ease-[cubic-bezier(0.32,0.72,0,1)]">
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  className="absolute top-4 right-4 p-2 text-gray-500 hover:text-gray-900"
                >
                  <X className="w-5 h-5" />
                </button>

                <div className="flex flex-col gap-4 text-[26px] font-medium text-gray-900 mb-8 mt-2">
                  <a
                    href="#case-studies"
                    onClick={() => setMobileMenuOpen(false)}
                    className="hover:text-gray-500 transition-colors"
                  >
                    Disclosures
                  </a>
                  <a
                    href="#about"
                    onClick={() => setMobileMenuOpen(false)}
                    className="hover:text-gray-500 transition-colors"
                  >
                    Methodology
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onEnterWorkspace();
                    }}
                    className="text-left hover:text-gray-500 transition-colors"
                  >
                    Research Terminal
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenAuth('signup');
                  }}
                  className="w-full bg-[#F26522] text-white py-3.5 px-6 rounded-full font-medium flex items-center justify-between shadow-md"
                >
                  <span>Launch Research Desk</span>
                  <div className="w-7 h-7 rounded-full bg-white text-[#F26522] flex items-center justify-center">
                    <ArrowRight className="w-4 h-4" />
                  </div>
                </button>
              </div>
            </div>
          )}

          {/* Spacer above Hero Content to push it to bottom */}
          <div className="flex-1" />

          {/* Hero Content */}
          <div className="w-full max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 pb-14 sm:pb-16 lg:pb-20">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/90 backdrop-blur-md border border-black/5 text-[12px] text-gray-900 tracking-wide mb-5 sm:mb-8 font-semibold shadow-xs">
              <span className="w-2 h-2 rounded-full bg-[#F26522]" />
              FinTrace · Institutional Intelligence Desk
            </div>

            <h1 className="font-display font-bold text-[clamp(2.1rem,6.8vw,4.4rem)] leading-[1.04] tracking-[-0.035em] text-gray-950">
              We extract financial truth
              <br className="hidden sm:block" />
              <span className="sm:hidden"> </span>
              for institutions ready to master
              <br className="hidden sm:block" />
              <span className="sm:hidden"> </span>
              Indian corporate disclosures.
            </h1>

            {/* CTA Row */}
            <div className="mt-8 sm:mt-12 flex flex-col sm:flex-row items-start sm:items-center gap-4 sm:gap-5">
              {/* Orange Button with Text Roll */}
              <button
                type="button"
                onClick={() => onOpenAuth('signup')}
                className="bg-[#F26522] hover:bg-[#e05a1a] text-white text-[13px] sm:text-[14px] font-medium rounded-full pl-5 sm:pl-6 pr-2 py-2 flex items-center gap-3 sm:gap-4 group transition-all duration-300 shadow-sm active:scale-95"
              >
                {renderTextRoll('Launch Research Desk')}
                <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white text-[#F26522] flex items-center justify-center transition-transform duration-500 ease-[cubic-bezier(0.25,0.1,0.25,1)] group-hover:-rotate-45">
                  <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                </div>
              </button>

              {/* Clean Institutional Compliance Shield Badge (NO SPIKY CLAUSE LOGO) */}
              <div className="bg-white/95 backdrop-blur-md rounded-[6px] px-3.5 py-2 flex items-center gap-3 shadow-[0_2px_8px_rgba(0,0,0,0.08)] hover:shadow-[0_4px_16px_rgba(0,0,0,0.12)] transition-shadow border border-black/5">
                <div className="w-6 h-6 rounded-full bg-amber-50 border border-amber-200 text-[#C08532] flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-4 h-4 stroke-[2.2]" />
                </div>
                <div className="flex flex-col">
                  <span className="text-[13px] sm:text-[14px] font-semibold text-gray-900 leading-tight">
                    BSE & NSE Verified Filings
                  </span>
                  <span className="text-[10px] text-gray-500 font-medium">
                    Direct statutory disclosures with audited citation hash
                  </span>
                </div>
                <span className="text-[10px] sm:text-[11px] bg-gray-900 text-white px-2 py-0.5 rounded font-semibold ml-1">
                  SEBI Compliant
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* =========================================================================
            SECTION 2: ABOUT / METHODOLOGY (Continuous Glass Shader Canvas)
           ========================================================================= */}
        <section id="about" className="relative z-10 bg-transparent pt-16 sm:pt-20 lg:pt-28 pb-14 sm:pb-18 lg:pb-24 overflow-hidden">
          <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12">
            {/* Badge Row */}
            <div className="flex items-center gap-3 mb-6 sm:mb-8">
              <div className="w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-gray-900 text-white text-[11px] sm:text-[12px] font-semibold flex items-center justify-center">
                1
              </div>
              <div className="text-[12px] sm:text-[13px] font-medium border border-gray-300 bg-white/80 rounded-full px-3 sm:px-4 py-1 sm:py-1.5 text-gray-900 shadow-2xs">
                Introducing FinTrace
              </div>
            </div>

            {/* Heading h2 */}
            <h2 className="font-display font-bold text-[clamp(1.75rem,4.2vw,3.3rem)] leading-[1.08] tracking-[-0.03em] text-gray-950 mb-10 sm:mb-14 lg:mb-20">
              Evidence-backed research, delivering
              <br />
              audited results across Indian corporate filings.
            </h2>

            {/* Content Area - MOBILE / TABLET (lg:hidden) */}
            <div className="lg:hidden space-y-6">
              <p className="text-[15px] sm:text-[17px] leading-[1.6] font-medium text-gray-900">
                Through automated regulatory ingestion, period-aware retrieval and mathematical reconciliation, we help institutional analysts, equity researchers, and risk officers extract verifiable financial truth from thousands of pages of Indian corporate disclosures.
              </p>

              <button
                type="button"
                onClick={() => onOpenAuth('signup')}
                className="bg-[#F26522] hover:bg-[#e05a1a] text-white text-[13px] sm:text-[14px] font-medium rounded-full pl-5 pr-2 py-2 flex items-center gap-3 group transition-all duration-300 shadow-sm active:scale-95"
              >
                {renderTextRoll('Explore Methodology')}
                <div className="w-7 h-7 rounded-full bg-white text-[#F26522] flex items-center justify-center transition-transform duration-500 ease-[cubic-bezier(0.25,0.1,0.25,1)] group-hover:-rotate-45">
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </button>
            </div>

            {/* Content Area - DESKTOP: 100% NATIVE CODE-RENDERED FINANCIAL COMPONENTS */}
            <div className="grid grid-cols-1 lg:grid-cols-[28%_1fr_46%] items-end gap-6 xl:gap-8 pt-4">
              {/* LEFT CARD: NATIVE VECTOR TATA MOTORS FILING AUDIT CARD (NO FAKE PAPER IMAGE) */}
              <div className="self-end">
                <div
                  onClick={() => onOpenAuth('signin')}
                  className="rounded-2xl border border-slate-200/90 shadow-md bg-white p-5 cursor-pointer hover:border-blue-400 hover:shadow-lg transition-all duration-300 flex flex-col justify-between aspect-[438/360]"
                >
                  {/* Card Header */}
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-full bg-[#1D4ED8] text-white font-black text-xs flex items-center justify-center shadow-xs">
                        TM
                      </div>
                      <div>
                        <div className="text-xs font-bold text-gray-900">Tata Motors Limited</div>
                        <div className="text-[10px] text-gray-500 font-mono">NSE: TATAMOTORS • Q3 FY24</div>
                      </div>
                    </div>
                    <span className="px-2 py-0.5 rounded text-[9.5px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                      SEBI LODR 33
                    </span>
                  </div>

                  {/* Balance Sheet Deleveraging Excerpt */}
                  <div className="space-y-3 py-2">
                    <div className="text-[11px] font-bold text-gray-900 uppercase tracking-wider">
                      Audited Balance Sheet Excerpt
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                        <div className="text-[9.5px] text-gray-500 font-medium">Net Debt Reduction</div>
                        <div className="text-sm font-extrabold text-emerald-600 mt-0.5 tabular-nums">-₹9,500 Cr</div>
                      </div>
                      <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                        <div className="text-[9.5px] text-gray-500 font-medium">JLR Free Cash Flow</div>
                        <div className="text-sm font-extrabold text-gray-900 mt-0.5 tabular-nums">£7.3 Billion</div>
                      </div>
                    </div>

                    {/* Deleveraging Progress Bar */}
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-[10px] font-semibold text-gray-600">
                        <span>Net Automotive Deleveraging Trajectory</span>
                        <span className="text-emerald-600 font-bold">78% to Zero Debt</span>
                      </div>
                      <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden flex">
                        <div className="w-[78%] bg-emerald-500 rounded-full" />
                      </div>
                    </div>
                  </div>

                  {/* Footer with Verified SHA-256 Stamp */}
                  <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between text-[10px]">
                    <span className="flex items-center gap-1 font-mono text-emerald-700 font-semibold">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      SHA-256: 7b42a98f...
                    </span>
                    <span className="text-blue-600 font-semibold hover:underline">
                      Inspect Excerpt →
                    </span>
                  </div>
                </div>
              </div>

              {/* CENTER COLUMN: THESIS & ORANGE BUTTON (Desktop) */}
              <div className="hidden lg:flex self-start flex-col justify-end items-end pr-2">
                <p className="text-[15px] xl:text-[17px] leading-[1.65] font-medium text-gray-900 text-right mb-8">
                  Through automated ingestion,
                  <br />
                  period-aware parsing and
                  <br />
                  mathematical verification, we help
                  <br />
                  institutions extract audit-grade
                  <br />
                  truth from Indian filings.
                </p>

                <button
                  type="button"
                  onClick={() => onOpenAuth('signup')}
                  className="bg-[#F26522] hover:bg-[#e05a1a] text-white text-[13px] font-medium rounded-full pl-5 pr-2 py-2 flex items-center gap-3 group transition-all duration-300 shadow-sm active:scale-95"
                >
                  {renderTextRoll('Explore Methodology')}
                  <div className="w-7 h-7 rounded-full bg-white text-[#F26522] flex items-center justify-center transition-transform duration-500 ease-[cubic-bezier(0.25,0.1,0.25,1)] group-hover:-rotate-45">
                    <ArrowRight className="w-3.5 h-3.5" />
                  </div>
                </button>
              </div>

              {/* RIGHT CARD: NATIVE VECTOR MULTI-PERIOD COMPARATIVE MATRIX TERMINAL */}
              <div className="self-end">
                <div
                  onClick={() => onOpenAuth('signin')}
                  className="rounded-2xl border border-slate-200/90 shadow-md bg-white p-5 cursor-pointer hover:border-blue-400 hover:shadow-lg transition-all duration-300 aspect-[3/2] flex flex-col justify-between"
                >
                  {/* Top Query Bar */}
                  <div className="flex items-center gap-2 p-2 rounded-xl bg-slate-50 border border-slate-200/80 text-xs">
                    <Search className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="text-slate-800 font-medium truncate">
                      Compare operating margins & debt covenants across 3 reporting periods
                    </span>
                    <span className="ml-auto px-2 py-0.5 rounded-full text-[9px] font-bold bg-blue-100 text-blue-700 shrink-0">
                      Multi-Company
                    </span>
                  </div>

                  {/* Native Financial Matrix Table */}
                  <div className="overflow-x-auto my-2">
                    <table className="w-full text-left text-[11px] tabular-nums">
                      <thead>
                        <tr className="border-b border-slate-200 text-gray-500 text-[10px] uppercase font-semibold">
                          <th className="py-1.5 pr-2">Metric</th>
                          <th className="py-1.5 px-2 text-right">Tata Motors (Q3)</th>
                          <th className="py-1.5 px-2 text-right">Reliance (Q3)</th>
                          <th className="py-1.5 pl-2 text-right">TCS (Q3)</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 font-medium text-gray-900">
                        <tr>
                          <td className="py-2 text-gray-600 font-sans flex items-center gap-1">
                            Revenue (₹ Cr)
                            <span className="text-[9px] font-mono text-blue-600">[Note 4]</span>
                          </td>
                          <td className="py-2 px-2 text-right font-bold">1,10,577</td>
                          <td className="py-2 px-2 text-right font-bold">2,31,886</td>
                          <td className="py-2 pl-2 text-right font-bold">60,583</td>
                        </tr>
                        <tr>
                          <td className="py-2 text-gray-600 font-sans flex items-center gap-1">
                            EBITDA Margin
                            <span className="text-[9px] font-mono text-emerald-600">[Ex-1]</span>
                          </td>
                          <td className="py-2 px-2 text-right text-emerald-600 font-bold">13.9%</td>
                          <td className="py-2 px-2 text-right text-emerald-600 font-bold">18.1%</td>
                          <td className="py-2 pl-2 text-right text-emerald-600 font-bold">25.0%</td>
                        </tr>
                        <tr>
                          <td className="py-2 text-gray-600 font-sans flex items-center gap-1">
                            Net Automotive Debt
                            <span className="text-[9px] font-mono text-amber-600">[BSE 33]</span>
                          </td>
                          <td className="py-2 px-2 text-right text-emerald-600 font-bold">-₹9,500 Cr</td>
                          <td className="py-2 px-2 text-right text-gray-500 font-normal">N/A (Retail/O2C)</td>
                          <td className="py-2 pl-2 text-right text-gray-500 font-normal">Zero Debt</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  {/* Bottom Status */}
                  <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between text-[10px]">
                    <span className="flex items-center gap-1.5 text-slate-700 font-semibold">
                      <Database className="w-3.5 h-3.5 text-[#C08532]" />
                      Comparative Disclosure Matrix • 3 Reporting Periods
                    </span>
                    <span className="text-emerald-700 font-bold flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                      Live Terminal Feed
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* =========================================================================
            SECTION 3: CASE STUDIES / DOCUMENTARY EVIDENCE (Continuous Glass Shader)
           ========================================================================= */}
        <section id="case-studies" className="relative z-10 bg-transparent pt-16 sm:pt-20 lg:pt-28 pb-16 sm:pb-20 lg:pb-28">
          <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12">
            {/* Badge Row */}
            <div className="flex items-center gap-3 mb-6 sm:mb-8">
              <div className="w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-gray-900 text-white text-[11px] sm:text-[12px] font-semibold flex items-center justify-center">
                2
              </div>
              <div className="text-[12px] sm:text-[13px] font-medium border border-gray-300 bg-white/80 rounded-full px-3 sm:px-4 py-1 sm:py-1.5 text-gray-900 shadow-2xs">
                Featured Disclosure Audits
              </div>
            </div>

            {/* Heading h2 */}
            <h2 className="font-display font-bold text-[clamp(2rem,5.5vw,3.8rem)] leading-[1.05] tracking-[-0.035em] text-gray-950 mb-2">
              Documentary Evidence
            </h2>
            <p className="text-sm sm:text-base text-gray-600 mb-10 sm:mb-14 lg:mb-16 max-w-2xl font-normal">
              Deep-dive financial research and multi-period filing audits across India's largest market-cap corporations.
            </p>

            {/* Cards Grid: 2 Columns - 100% NATIVE CODE-RENDERED ASSETS */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-7 lg:gap-8">
              {/* CARD 1: TATA MOTORS AUTOMOTIVE DELEVERAGING AUDIT */}
              <div
                onClick={() => onOpenAuth('signin')}
                className="group cursor-pointer flex flex-col"
              >
                <div className="aspect-[329/246] rounded-2xl overflow-hidden bg-[#0B132B] relative shadow-md border border-slate-700/60 p-5 flex flex-col justify-between">
                  {/* Financial Terminal Header */}
                  <div className="flex items-center justify-between border-b border-slate-700/80 pb-3">
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-lg bg-blue-600 text-white font-bold text-xs flex items-center justify-center">
                        TM
                      </div>
                      <div>
                        <div className="text-xs font-bold text-white leading-tight">Tata Motors Limited</div>
                        <div className="text-[10px] text-slate-400">NSE: TATAMOTORS • Q3 FY24 Balance Sheet</div>
                      </div>
                    </div>
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-950/80 text-emerald-400 border border-emerald-800/60">
                      DELEVERAGING PASS
                    </span>
                  </div>

                  {/* Financial Waterfall Visual */}
                  <div className="my-auto py-2 space-y-2.5">
                    <div className="flex items-center justify-between text-xs text-slate-300">
                      <span>Automotive Net Debt Reduction:</span>
                      <span className="font-extrabold text-emerald-400 text-base tabular-nums">-₹9,500 Cr</span>
                    </div>

                    {/* SVG Curve Chart */}
                    <svg className="w-full h-12 overflow-visible" viewBox="0 0 300 40">
                      <defs>
                        <linearGradient id="chartGlow" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#10B981" stopOpacity="0.3" />
                          <stop offset="100%" stopColor="#10B981" stopOpacity="0.0" />
                        </linearGradient>
                      </defs>
                      <path d="M 0,35 Q 60,32 120,24 T 200,16 T 300,6 L 300,40 L 0,40 Z" fill="url(#chartGlow)" />
                      <path d="M 0,35 Q 60,32 120,24 T 200,16 T 300,6" fill="none" stroke="#10B981" strokeWidth="2" />
                      <circle cx="300" cy="6" r="3" fill="#10B981" />
                    </svg>

                    <div className="flex items-center justify-between text-[10px] text-slate-400 pt-1 font-mono">
                      <span>Gross Debt: ₹38,400 Cr</span>
                      <span>FCF: £7.3B (JLR)</span>
                      <span>Net Debt: ₹9,500 Cr</span>
                    </div>
                  </div>

                  {/* Bottom Verified Badge & Expanding Pill Button */}
                  <div className="flex items-center justify-between pt-2 border-t border-slate-800">
                    <span className="text-[10px] text-slate-400 font-mono flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                      sha256:7b42a98f01c8de44
                    </span>

                    {/* Expanding White Button on Hover */}
                    <div className="h-9 w-9 group-hover:w-[154px] bg-white rounded-full transition-all duration-300 ease-in-out flex items-center justify-between px-2.5 overflow-hidden shadow-md">
                      <span className="text-[13px] font-medium text-gray-900 opacity-0 group-hover:opacity-100 transition-opacity duration-300 delay-100 whitespace-nowrap pl-1">
                        Inspect filing
                      </span>
                      <svg
                        className="w-3.5 h-3.5 text-gray-900 shrink-0 -rotate-45 group-hover:rotate-0 transition-transform duration-300"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
                        <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
                      </svg>
                    </div>
                  </div>
                </div>

                <p className="text-[13px] sm:text-[14px] text-gray-600 mt-4 leading-relaxed font-normal">
                  Winner of Financial Transparency Benchmark 2025 — multi-period automotive deleveraging and free cash flow audit across JLR and India CV segments.
                </p>
                <div className="text-[14px] sm:text-[15px] font-semibold text-gray-900 mt-1">
                  Tata Motors · Automotive Deleveraging Audit
                </div>
              </div>

              {/* CARD 2: ADANI PORTS DEBT COVENANTS & MATURITY AUDIT */}
              <div
                onClick={() => onOpenAuth('signin')}
                className="group cursor-pointer flex flex-col"
              >
                <div className="aspect-[329/246] rounded-2xl overflow-hidden bg-[#0A0E17] relative shadow-md border border-slate-700/60 p-5 flex flex-col justify-between">
                  {/* Header */}
                  <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                    <div>
                      <div className="text-xs font-bold text-white leading-tight">Adani Ports & SEZ</div>
                      <div className="text-[10px] text-slate-400 font-mono">NSE: ADANIPORTS • Foreign Currency Covenants</div>
                    </div>
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-cyan-950/80 text-cyan-400 border border-cyan-800/60">
                      COVENANT PASS
                    </span>
                  </div>

                  {/* Native SVG Debt Maturity Schedule Bars */}
                  <div className="my-auto py-2 space-y-2">
                    <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono">
                      <span>Debt Maturity Schedule (₹ Crores)</span>
                      <span className="text-cyan-400">DSCR: 2.45x • PASS</span>
                    </div>

                    <div className="grid grid-cols-5 gap-2 items-end h-16 pt-2">
                      <div className="flex flex-col items-center gap-1">
                        <div className="w-full bg-cyan-500/70 rounded-xs h-6" />
                        <span className="text-[8.5px] text-slate-400 font-mono">FY25</span>
                      </div>
                      <div className="flex flex-col items-center gap-1">
                        <div className="w-full bg-cyan-500/80 rounded-xs h-9" />
                        <span className="text-[8.5px] text-slate-400 font-mono">FY26</span>
                      </div>
                      <div className="flex flex-col items-center gap-1">
                        <div className="w-full bg-cyan-500/90 rounded-xs h-12" />
                        <span className="text-[8.5px] text-slate-400 font-mono">FY27</span>
                      </div>
                      <div className="flex flex-col items-center gap-1">
                        <div className="w-full bg-cyan-400 rounded-xs h-14" />
                        <span className="text-[8.5px] text-slate-400 font-mono">FY28</span>
                      </div>
                      <div className="flex flex-col items-center gap-1">
                        <div className="w-full bg-emerald-400 rounded-xs h-16" />
                        <span className="text-[8.5px] text-slate-400 font-mono">FY29+</span>
                      </div>
                    </div>
                  </div>

                  {/* Bottom Action */}
                  <div className="flex items-center justify-between pt-2 border-t border-slate-800">
                    <span className="text-[10px] text-slate-400 font-mono">
                      Ind AS Note 21 Term Loan Citations
                    </span>

                    {/* Expanding Dark Button on Hover */}
                    <div className="h-9 w-9 group-hover:w-[168px] bg-gray-900 border border-white/20 text-white rounded-full transition-all duration-300 ease-in-out flex items-center justify-between px-2.5 overflow-hidden shadow-lg">
                      <span className="text-[13px] font-medium text-white opacity-0 group-hover:opacity-100 transition-opacity duration-300 delay-100 whitespace-nowrap pl-1">
                        View audit trail
                      </span>
                      <div className="-rotate-45 group-hover:rotate-0 transition-transform duration-300 shrink-0">
                        <ArrowRight className="w-3.5 h-3.5 text-white" />
                      </div>
                    </div>
                  </div>
                </div>

                <p className="text-[13px] sm:text-[14px] text-gray-600 mt-4 leading-relaxed font-normal">
                  Tracing foreign currency debt covenants, related-party guarantees, and regulatory response filings with cryptographic citation proof.
                </p>
                <div className="text-[14px] sm:text-[15px] font-semibold text-gray-900 mt-1">
                  Adani Ports · Debt & Disclosure Trajectory
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* =========================================================================
            SECTION 4: COMPACT PROFESSIONAL SAAS FOOTER (1/3rd Size, Clean & Sleek)
           ========================================================================= */}
        <footer className="relative z-10 w-full max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 pt-8 sm:pt-12 pb-8 sm:pb-12">
          <div className="rounded-2xl sm:rounded-3xl bg-white/90 backdrop-blur-md border border-black/5 p-4 sm:p-6 lg:px-8 shadow-[0_4px_24px_rgba(0,0,0,0.03)] flex flex-col gap-4">
            {/* Main Bar: Brand, Status, Essential Links & Primary Action */}
            <div className="flex flex-col md:flex-row items-center justify-between gap-4">
              {/* Left: Brand Identity & Live Ingestion Status */}
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={onEnterWorkspace}
                  className="flex items-center gap-2 group transition-transform active:scale-95 cursor-pointer"
                >
                  <img
                    src="/media/fintrace-logo.jpg"
                    alt="FinTrace Logo"
                    className="h-9 sm:h-10 w-auto object-contain rounded mix-blend-multiply transition-transform group-hover:scale-105"
                  />
                </button>

                <div className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200/80 text-emerald-700 text-[10.5px] font-semibold">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  <span>BSE · NSE Ingestion Active</span>
                </div>
              </div>

              {/* Center: Essential Navigation & Statutory Links */}
              <div className="flex items-center flex-wrap justify-center gap-4 sm:gap-6 text-xs font-medium text-gray-600">
                <a href="#case-studies" className="hover:text-gray-950 transition-colors">
                  Disclosures
                </a>
                <a href="#about" className="hover:text-gray-950 transition-colors">
                  Methodology
                </a>
                <button
                  type="button"
                  onClick={() => onOpenAuth('signin')}
                  className="hover:text-gray-950 transition-colors"
                >
                  Coverage
                </button>
                <button
                  type="button"
                  onClick={onEnterWorkspace}
                  className="hover:text-gray-950 transition-colors"
                >
                  Research Terminal
                </button>
                <span className="text-gray-300 hidden sm:inline">·</span>
                <button
                  type="button"
                  onClick={() => onOpenAuth('signin')}
                  className="hover:text-gray-950 transition-colors text-gray-500"
                >
                  SEBI LODR
                </button>
                <button
                  type="button"
                  onClick={() => onOpenAuth('signin')}
                  className="hover:text-gray-950 transition-colors text-gray-500"
                >
                  Privacy
                </button>
              </div>

              {/* Right: Compact Action */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onEnterWorkspace}
                  className="hidden xl:inline-flex text-[11px] font-medium text-gray-500 hover:text-gray-900 px-2 py-1 transition-colors"
                >
                  Guest Analyst
                </button>
                <button
                  type="button"
                  onClick={() => onOpenAuth('signup')}
                  className="bg-[#F26522] hover:bg-[#e05a1a] text-white text-xs font-semibold rounded-full pl-3.5 pr-1.5 py-1.5 flex items-center gap-2 group transition-all duration-300 shadow-xs active:scale-95"
                >
                  {renderTextRoll('Launch Desk')}
                  <div className="w-5 h-5 rounded-full bg-white text-[#F26522] flex items-center justify-center transition-transform duration-500 ease-[cubic-bezier(0.25,0.1,0.25,1)] group-hover:-rotate-45">
                    <ArrowRight className="w-3 h-3" />
                  </div>
                </button>
              </div>
            </div>

            {/* Bottom Row: Ultra-Compact Disclaimer, Copyright & Back to Top */}
            <div className="border-t border-black/5 pt-3 flex flex-col sm:flex-row items-center justify-between gap-2 text-[10.5px] text-gray-400 font-normal">
              <p>
                © 2026 FinTrace Financial Technologies · Statutory disclosures sourced directly from BSE, NSE & SEBI repositories.
              </p>

              <button
                type="button"
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                className="inline-flex items-center gap-1 text-gray-500 hover:text-gray-950 transition-colors font-medium cursor-pointer"
              >
                <span>Back to top</span>
                <ArrowUp className="w-3 h-3" />
              </button>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}

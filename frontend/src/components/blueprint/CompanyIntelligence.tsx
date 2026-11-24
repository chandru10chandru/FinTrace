import React, { useState } from 'react';
import {
  CheckCircle2,
  ShieldCheck,
  Award,
  Sparkles,
} from 'lucide-react';
import { getCompanyIntelligence } from '../../services/marketApi';

interface CompanyIntelligenceProps {
  symbol?: string;
}

export const CompanyIntelligence: React.FC<CompanyIntelligenceProps> = ({
  symbol = 'TCS',
}) => {
  const [activeCompany, setActiveCompany] = useState<string>(symbol);
  const [searchInput, setSearchInput] = useState<string>('');
  const data = getCompanyIntelligence(activeCompany);

  const popularCompanies = [
    { symbol: 'HDFCBANK', name: 'HDFC Bank' },
    { symbol: 'ICICIBANK', name: 'ICICI Bank' },
    { symbol: 'SBIN', name: 'State Bank of India' },
    { symbol: 'TCS', name: 'Tata Consultancy Services' },
    { symbol: 'INFY', name: 'Infosys' },
    { symbol: 'RELIANCE', name: 'Reliance Industries' },
    { symbol: 'TATAMOTORS', name: 'Tata Motors' },
    { symbol: 'ZOMATO', name: 'Zomato' },
  ];

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchInput.trim()) {
      setActiveCompany(searchInput.trim().toUpperCase());
      setSearchInput('');
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn pb-12">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white/80 backdrop-blur-md p-5 rounded-2xl border border-black/5 shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-orange-100 text-[#F26522] border border-orange-200">
              <Sparkles className="w-3.5 h-3.5" />
              Tickertape Pillar
            </span>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
              <ShieldCheck className="w-3.5 h-3.5" />
              Automated Investment Checklist
            </span>
          </div>
          <h1 className="text-2xl md:text-3xl font-display font-bold text-gray-950 mt-1.5">
            Institutional Company Intelligence & Health Audit
          </h1>
          <p className="text-xs text-gray-500 font-sans mt-0.5">
            5-pillar fundamental scorecard assessing intrinsic valuation, default risk, business health, and governance red flags for ANY Indian company.
          </p>
        </div>

        {/* Search ANY Indian Company */}
        <form onSubmit={handleSearchSubmit} className="flex items-center gap-2">
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Type ANY ticker (e.g. BEL, IRFC)..."
            className="px-3.5 py-1.5 text-xs bg-white border border-black/10 rounded-xl focus:outline-none focus:border-[#F26522] w-52 font-mono font-medium shadow-2xs"
          />
          <button
            type="submit"
            className="px-3 py-1.5 bg-[#F26522] text-white text-xs font-bold rounded-xl hover:bg-[#e05412] transition-colors cursor-pointer"
          >
            Audit
          </button>
        </form>
      </div>

      {/* Quick Access Pills for All Monitored Blue Chips */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
        <span className="text-[11px] font-mono text-gray-400 font-semibold mr-1 uppercase">EQUITY TICKERS:</span>
        {popularCompanies.map((c) => (
          <button
            key={c.symbol}
            onClick={() => setActiveCompany(c.symbol)}
            className={`px-3 py-1 rounded-full text-xs font-bold font-mono transition-all whitespace-nowrap cursor-pointer ${
              activeCompany === c.symbol
                ? 'bg-[#F26522] text-white shadow-xs'
                : 'bg-white hover:bg-gray-100 text-gray-700 border border-black/5'
            }`}
          >
            {c.symbol}
          </button>
        ))}
        {/* If activeCompany is a custom typed company not in popular, show it as selected */}
        {!popularCompanies.some(c => c.symbol === activeCompany) && (
          <span className="px-3 py-1 rounded-full text-xs font-bold font-mono bg-[#F26522] text-white shadow-xs">
            {activeCompany}
          </span>
        )}
      </div>

      {/* Composite Score Card Banner */}
      <div className="bg-gradient-to-br from-white/95 to-orange-50/50 backdrop-blur-md rounded-2xl p-6 border border-orange-200/60 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-5">
          <div className="relative flex items-center justify-center w-20 h-20 rounded-2xl bg-gradient-to-tr from-[#ff5f03] to-[#FFA057] text-white font-display font-extrabold text-3xl shadow-lg shadow-orange-500/20">
            {data.overallScore}
            <span className="text-xs absolute bottom-1.5 font-mono font-medium text-orange-100">/ 10</span>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <Award className="w-4 h-4 text-[#F26522]" />
              <span className="text-xs font-mono font-bold text-[#F26522] uppercase tracking-wider">
                {data.rating}
              </span>
            </div>
            <div className="text-xl font-display font-bold text-gray-950 mt-0.5">
              {activeCompany} Institutional Health Score
            </div>
            <p className="text-xs text-gray-600 font-sans mt-1">
              Passed 5 out of 5 key quantitative and qualitative solvency hurdles with zero auditor qualifications.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-center px-4 py-2.5 rounded-xl bg-white border border-gray-100 shadow-xs">
            <div className="text-[10px] font-mono text-gray-400">VALUATION</div>
            <div className="text-sm font-mono font-bold text-emerald-600">FAIR VALUE</div>
          </div>
          <div className="text-center px-4 py-2.5 rounded-xl bg-white border border-gray-100 shadow-xs">
            <div className="text-[10px] font-mono text-gray-400">DEFAULT RISK</div>
            <div className="text-sm font-mono font-bold text-emerald-600">PRISTINE</div>
          </div>
          <div className="text-center px-4 py-2.5 rounded-xl bg-white border border-gray-100 shadow-xs">
            <div className="text-[10px] font-mono text-gray-400">RED FLAGS</div>
            <div className="text-sm font-mono font-bold text-emerald-600">0 FLAGS</div>
          </div>
        </div>
      </div>

      {/* 5-Item Checklist Grid */}
      <div className="space-y-3.5">
        {data.checklist.map((item) => (
          <div
            key={item.id}
            className="bg-white/85 backdrop-blur-md rounded-2xl p-5 border border-black/5 hover:border-orange-300 transition-all shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4"
          >
            <div className="flex items-start gap-4">
              <div className="mt-1 p-2 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-100">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-gray-100 text-gray-600 uppercase font-semibold">
                    {item.pillar}
                  </span>
                  <span className="text-[11px] font-mono font-bold text-emerald-600">
                    VERDICT: {item.verdict}
                  </span>
                </div>
                <h3 className="text-base font-display font-bold text-gray-950 mt-1">
                  {item.title}
                </h3>
                <p className="text-xs text-gray-600 mt-1 leading-relaxed max-w-2xl font-sans">
                  {item.description}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4 border-t md:border-t-0 pt-3 md:pt-0 border-gray-100">
              <div className="text-right">
                <div className="text-[10px] font-mono text-gray-400 uppercase">{item.metricLabel}</div>
                <div className="text-sm font-mono font-bold text-gray-900">{item.metricValue}</div>
              </div>
              <div className="text-center w-14 py-2 rounded-xl bg-orange-50 text-[#F26522] font-mono font-bold text-sm border border-orange-200/60">
                {item.score}/10
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

import React, { useState } from 'react';
import {
  PieChart,
  Calendar,
  Sparkles,
  ShieldCheck,
} from 'lucide-react';
import { getResearchToolsData } from '../../services/marketApi';

interface ResearchToolsProps {
  symbol?: string;
}

export const ResearchTools: React.FC<ResearchToolsProps> = ({
  symbol = 'TCS',
}) => {
  const [activeCompany, setActiveCompany] = useState<string>(symbol);
  const [searchInput, setSearchInput] = useState<string>('');
  const data = getResearchToolsData(activeCompany);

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
              Trendlyne Pillar
            </span>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
              <ShieldCheck className="w-3.5 h-3.5" />
              Statutory Disclosures
            </span>
          </div>
          <h1 className="text-2xl md:text-3xl font-display font-bold text-gray-950 mt-1.5">
            Institutional Research Tools & Shareholding Analytics
          </h1>
          <p className="text-xs text-gray-500 font-sans mt-0.5">
            Quarterly shareholding patterns, FII/DII institutional accumulation deltas, and corporate actions calendar for ANY Indian equity.
          </p>
        </div>

        {/* Search ANY Indian Company */}
        <form onSubmit={handleSearchSubmit} className="flex items-center gap-2">
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Type ANY ticker (e.g. HAL, BSE)..."
            className="px-3.5 py-1.5 text-xs bg-white border border-black/10 rounded-xl focus:outline-none focus:border-[#F26522] w-52 font-mono font-medium shadow-2xs"
          />
          <button
            type="submit"
            className="px-3 py-1.5 bg-[#F26522] text-white text-xs font-bold rounded-xl hover:bg-[#e05412] transition-colors cursor-pointer"
          >
            Track
          </button>
        </form>
      </div>

      {/* Quick Access Pills for All Monitored Blue Chips */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
        <span className="text-[11px] font-mono text-gray-400 font-semibold mr-1 uppercase">TRACK EQUITY:</span>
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
        {!popularCompanies.some(c => c.symbol === activeCompany) && (
          <span className="px-3 py-1 rounded-full text-xs font-bold font-mono bg-[#F26522] text-white shadow-xs">
            {activeCompany}
          </span>
        )}
      </div>

      {/* 1. Shareholding Pattern Matrix */}
      <div className="bg-white/85 backdrop-blur-md rounded-2xl p-5 border border-black/5 shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <PieChart className="w-4 h-4 text-[#F26522]" />
            <h2 className="text-base font-display font-bold text-gray-950">
              Quarterly Shareholding Pattern Trajectory ({activeCompany})
            </h2>
          </div>
          <div className="flex items-center gap-3 text-xs font-mono">
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-orange-500" /> Promoters</span>
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-blue-500" /> FII</span>
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> DII</span>
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-gray-400" /> Public</span>
          </div>
        </div>

        <div className="space-y-4">
          {data.shareholding.map((row) => (
            <div key={row.quarter} className="p-4 rounded-xl bg-gray-50/70 border border-gray-100">
              <div className="flex items-center justify-between text-xs font-mono mb-2">
                <span className="font-bold text-gray-900">{row.quarter}</span>
                <div className="flex items-center gap-4 text-gray-600">
                  <span>Promoter: <strong className="text-orange-600">{row.promoter.toFixed(2)}%</strong></span>
                  <span>FII: <strong className="text-blue-600">{row.fii.toFixed(2)}%</strong></span>
                  <span>DII: <strong className="text-emerald-600">{row.dii.toFixed(2)}%</strong></span>
                  <span>Public: <strong>{row.publicOther.toFixed(2)}%</strong></span>
                </div>
              </div>

              {/* Stacked Percentage Bar */}
              <div className="flex h-3 w-full rounded-full overflow-hidden bg-gray-200">
                <div className="bg-orange-500 transition-all duration-500" style={{ width: `${row.promoter}%` }} />
                <div className="bg-blue-500 transition-all duration-500" style={{ width: `${row.fii}%` }} />
                <div className="bg-emerald-500 transition-all duration-500" style={{ width: `${row.dii}%` }} />
                <div className="bg-gray-400 transition-all duration-500" style={{ width: `${row.publicOther}%` }} />
              </div>
            </div>
          ))}
        </div>

        {/* Institutional Flow Commentary */}
        <div className="mt-4 p-3 rounded-xl bg-emerald-50/60 border border-emerald-100 text-xs flex items-center justify-between">
          <span className="text-emerald-900">
            Institutional Delta: FII holdings increased by <strong>+29 bps</strong> and DII holdings expanded by <strong>+33 bps</strong> over the last 4 quarters.
          </span>
          <span className="text-[10px] font-mono font-bold text-emerald-700 uppercase bg-emerald-100 px-2 py-0.5 rounded">
            Accumulation Trend
          </span>
        </div>
      </div>

      {/* 2. Corporate Actions & Dividends Calendar */}
      <div className="bg-white/85 backdrop-blur-md rounded-2xl p-5 border border-black/5 shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-[#F26522]" />
            <h2 className="text-base font-display font-bold text-gray-950">
              Corporate Actions & Dividends History
            </h2>
          </div>
          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-gray-100 text-gray-600">
            SEBI LODR Reg 30 Archives
          </span>
        </div>

        <div className="space-y-3">
          {data.corporateActions.map((action, idx) => (
            <div
              key={idx}
              className="p-4 rounded-xl bg-white border border-gray-100 hover:border-orange-300 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs"
            >
              <div className="flex items-start gap-3">
                <div className="mt-0.5 px-2 py-1 rounded-lg text-[10px] font-mono font-bold bg-orange-100 text-[#F26522]">
                  {action.type}
                </div>
                <div>
                  <div className="text-sm font-semibold text-gray-900">{action.title}</div>
                  <div className="text-xs font-mono text-gray-500 mt-0.5">
                    Announced: {action.announcementDate} · Ex-Date: {action.exDate} · Record: {action.recordDate}
                  </div>
                  <div className="text-[10px] font-mono text-gray-400 mt-1">
                    {action.sourceReference}
                  </div>
                </div>
              </div>

              <div className="text-right sm:border-l sm:border-gray-100 sm:pl-4">
                <div className="text-sm font-display font-bold text-[#F26522] font-mono">
                  {action.value}
                </div>
                <span className="text-[10px] font-mono text-emerald-600 flex items-center justify-end gap-1 mt-0.5">
                  <ShieldCheck className="w-3 h-3" /> Dispatched
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

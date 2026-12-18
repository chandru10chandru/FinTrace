import React, { useState, useEffect } from 'react';
import {
  FileText,
  Building2,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import {
  getCompanyFundamentals,
  fetchLiveFundamentals,
  FundamentalMetrics,
  QuarterlyResultRow,
  PeerComparisonRow,
} from '../../services/marketApi';

interface CompanyFundamentalsProps {
  initialSymbol?: string;
  onSelectPeer?: (symbol: string) => void;
}

export const CompanyFundamentals: React.FC<CompanyFundamentalsProps> = ({
  initialSymbol = 'TCS',
  onSelectPeer,
}) => {
  const [selectedSymbol, setSelectedSymbol] = useState<string>(initialSymbol);
  const [fundamentals, setFundamentals] = useState<{
    metrics: FundamentalMetrics;
    quarterly: QuarterlyResultRow[];
    peers: PeerComparisonRow[];
  } | null>(null);

  const availableCompanies = [
    { symbol: 'TCS', name: 'Tata Consultancy Services', sector: 'Information Technology' },
    { symbol: 'INFY', name: 'Infosys Limited', sector: 'Information Technology' },
    { symbol: 'RELIANCE', name: 'Reliance Industries Limited', sector: 'Energy & Conglomerate' },
    { symbol: 'TATAMOTORS', name: 'Tata Motors Limited', sector: 'Automotive & Mobility' },
  ];

  useEffect(() => {
    let isMounted = true;
    const initial = getCompanyFundamentals(selectedSymbol);
    if (initial) setFundamentals(initial);

    fetchLiveFundamentals(selectedSymbol)
      .then((live) => {
        if (isMounted && live) {
          setFundamentals(live);
        }
      })
      .catch(() => {});

    return () => {
      isMounted = false;
    };
  }, [selectedSymbol]);

  if (!fundamentals) return null;
  const { metrics, quarterly, peers } = fundamentals;

  return (
    <div className="space-y-6 animate-fadeIn pb-12">
      {/* Top Header & Company Selector */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white/80 backdrop-blur-md p-5 rounded-2xl border border-black/5 shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-orange-100 text-[#F26522] border border-orange-200">
              <Sparkles className="w-3.5 h-3.5" />
              Screener Pillar
            </span>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
              <ShieldCheck className="w-3.5 h-3.5" />
              Audited Ind AS Disclosures
            </span>
          </div>
          <div className="flex items-center gap-3 mt-1.5">
            <h1 className="text-2xl md:text-3xl font-display font-bold text-gray-950">
              {availableCompanies.find(c => c.symbol === selectedSymbol)?.name || selectedSymbol}
            </h1>
            <span className="px-2.5 py-0.5 rounded-lg text-xs font-mono font-bold bg-[#F26522] text-white">
              {selectedSymbol}
            </span>
          </div>
          <p className="text-xs text-gray-500 font-sans mt-0.5">
            Multi-period corporate financials, quarterly P&L comparison, balance sheet ratios & direct peer benchmarks.
          </p>
        </div>

        {/* Company Quick-Switch Buttons */}
        <div className="flex items-center gap-2 bg-gray-100/80 p-1.5 rounded-xl border border-gray-200/60 overflow-x-auto">
          {availableCompanies.map((c) => (
            <button
              key={c.symbol}
              onClick={() => setSelectedSymbol(c.symbol)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${
                selectedSymbol === c.symbol
                  ? 'bg-white text-[#F26522] shadow-xs'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              {c.symbol}
            </button>
          ))}
        </div>
      </div>

      {/* 1. Key Fundamental Ratios (9-Metric Card Grid) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
        <div className="bg-white/85 backdrop-blur-md rounded-2xl p-4 border border-black/5 shadow-xs">
          <div className="text-[10px] font-mono text-gray-400 uppercase">Market Cap</div>
          <div className="text-lg font-display font-bold text-gray-950 font-mono mt-0.5">
            ₹{metrics.marketCapCr.toLocaleString('en-IN')} Cr
          </div>
          <div className="text-[10px] font-mono text-emerald-600 mt-1">Large Cap Leader</div>
        </div>

        <div className="bg-white/85 backdrop-blur-md rounded-2xl p-4 border border-black/5 shadow-xs">
          <div className="text-[10px] font-mono text-gray-400 uppercase">Current Price / 52W Range</div>
          <div className="text-lg font-display font-bold text-gray-950 font-mono mt-0.5">
            ₹{metrics.currentPrice.toFixed(2)}
          </div>
          <div className="text-[10px] font-mono text-gray-500 mt-1">
            52W: ₹{metrics.low52w.toFixed(0)} - ₹{metrics.high52w.toFixed(0)}
          </div>
        </div>

        <div className="bg-white/85 backdrop-blur-md rounded-2xl p-4 border border-black/5 shadow-xs">
          <div className="text-[10px] font-mono text-gray-400 uppercase">Stock P/E vs Sector P/E</div>
          <div className="text-lg font-display font-bold text-gray-950 font-mono mt-0.5">
            {metrics.peRatio.toFixed(1)}x
          </div>
          <div className="text-[10px] font-mono text-gray-500 mt-1">
            Sector P/E: {metrics.sectorPe.toFixed(1)}x
          </div>
        </div>

        <div className="bg-white/85 backdrop-blur-md rounded-2xl p-4 border border-black/5 shadow-xs">
          <div className="text-[10px] font-mono text-gray-400 uppercase">Book Value per Share</div>
          <div className="text-lg font-display font-bold text-gray-950 font-mono mt-0.5">
            ₹{metrics.bookValue.toFixed(1)}
          </div>
          <div className="text-[10px] font-mono text-gray-500 mt-1">
            P/B Ratio: {(metrics.currentPrice / metrics.bookValue).toFixed(2)}x
          </div>
        </div>

        <div className="bg-white/85 backdrop-blur-md rounded-2xl p-4 border border-black/5 shadow-xs">
          <div className="text-[10px] font-mono text-gray-400 uppercase">Dividend Yield</div>
          <div className="text-lg font-display font-bold text-gray-950 font-mono mt-0.5">
            {metrics.dividendYield.toFixed(2)}%
          </div>
          <div className="text-[10px] font-mono text-emerald-600 mt-1">High Cash Return</div>
        </div>

        <div className="bg-white/85 backdrop-blur-md rounded-2xl p-4 border border-black/5 shadow-xs">
          <div className="text-[10px] font-mono text-gray-400 uppercase">ROCE %</div>
          <div className="text-lg font-display font-bold text-emerald-600 font-mono mt-0.5">
            {metrics.rocePercent.toFixed(1)}%
          </div>
          <div className="text-[10px] font-mono text-emerald-600 mt-1">Capital Efficient</div>
        </div>

        <div className="bg-white/85 backdrop-blur-md rounded-2xl p-4 border border-black/5 shadow-xs">
          <div className="text-[10px] font-mono text-gray-400 uppercase">ROE %</div>
          <div className="text-lg font-display font-bold text-emerald-600 font-mono mt-0.5">
            {metrics.roePercent.toFixed(1)}%
          </div>
          <div className="text-[10px] font-mono text-emerald-600 mt-1">Shareholder Return</div>
        </div>

        <div className="bg-white/85 backdrop-blur-md rounded-2xl p-4 border border-black/5 shadow-xs">
          <div className="text-[10px] font-mono text-gray-400 uppercase">Net Debt / EBITDA</div>
          <div className="text-lg font-display font-bold text-gray-950 font-mono mt-0.5">
            {metrics.netDebtToEbitda <= 0 ? 'Cash Rich' : `${metrics.netDebtToEbitda}x`}
          </div>
          <div className="text-[10px] font-mono text-emerald-600 mt-1">Solvent Balance Sheet</div>
        </div>

        <div className="bg-white/85 backdrop-blur-md rounded-2xl p-4 border border-black/5 shadow-xs">
          <div className="text-[10px] font-mono text-gray-400 uppercase">Face Value</div>
          <div className="text-lg font-display font-bold text-gray-950 font-mono mt-0.5">
            ₹{metrics.faceValue.toFixed(0)}
          </div>
          <div className="text-[10px] font-mono text-gray-500 mt-1">Subdivision Status: Done</div>
        </div>
      </div>

      {/* 2. Quarterly Results Table (Screener-style Matrix) */}
      <div className="bg-white/85 backdrop-blur-md rounded-2xl p-5 border border-black/5 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
          <div>
            <h2 className="text-base font-display font-bold text-gray-950 flex items-center gap-2">
              <FileText className="w-4 h-4 text-[#F26522]" />
              Quarterly Financial Results Matrix
            </h2>
            <p className="text-xs text-gray-500 font-sans mt-0.5">
              Consolidated financial statements extracted from authentic BSE/NSE statutory filings (Figures in ₹ Crores).
            </p>
          </div>
          <span className="text-[11px] font-mono px-2.5 py-1 rounded-full bg-orange-50 text-[#F26522] border border-orange-200">
            5 Quarters Disclosed
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs font-mono">
            <thead>
              <tr className="border-b border-gray-200/80 bg-gray-50/80 text-gray-600">
                <th className="py-2.5 px-3 text-left font-semibold">Financial Metric</th>
                {quarterly.map((q) => (
                  <th key={q.quarter} className="py-2.5 px-3 text-right font-semibold">
                    {q.quarter}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              <tr className="hover:bg-orange-50/40 transition-colors font-medium text-gray-900">
                <td className="py-2.5 px-3 text-left">Sales / Revenue</td>
                {quarterly.map((q) => (
                  <td key={q.quarter} className="py-2.5 px-3 text-right">
                    ₹{q.sales.toLocaleString('en-IN')}
                  </td>
                ))}
              </tr>
              <tr className="hover:bg-orange-50/40 transition-colors text-gray-600">
                <td className="py-2 px-3 text-left">Operating Expenses</td>
                {quarterly.map((q) => (
                  <td key={q.quarter} className="py-2 px-3 text-right">
                    ₹{q.expenses.toLocaleString('en-IN')}
                  </td>
                ))}
              </tr>
              <tr className="hover:bg-orange-50/40 transition-colors font-semibold text-gray-950 bg-orange-50/20">
                <td className="py-2.5 px-3 text-left text-[#F26522]">Operating Profit (EBITDA)</td>
                {quarterly.map((q) => (
                  <td key={q.quarter} className="py-2.5 px-3 text-right text-[#F26522]">
                    ₹{q.operatingProfit.toLocaleString('en-IN')}
                  </td>
                ))}
              </tr>
              <tr className="hover:bg-orange-50/40 transition-colors font-semibold text-emerald-700 bg-emerald-50/20">
                <td className="py-2 px-3 text-left">Operating Margin % (OPM)</td>
                {quarterly.map((q) => (
                  <td key={q.quarter} className="py-2 px-3 text-right">
                    {q.opmPercent.toFixed(1)}%
                  </td>
                ))}
              </tr>
              <tr className="hover:bg-orange-50/40 transition-colors text-gray-600">
                <td className="py-2 px-3 text-left">Other Income</td>
                {quarterly.map((q) => (
                  <td key={q.quarter} className="py-2 px-3 text-right">
                    ₹{q.otherIncome}
                  </td>
                ))}
              </tr>
              <tr className="hover:bg-orange-50/40 transition-colors text-gray-600">
                <td className="py-2 px-3 text-left">Depreciation & Amortization</td>
                {quarterly.map((q) => (
                  <td key={q.quarter} className="py-2 px-3 text-right">
                    ₹{q.depreciation}
                  </td>
                ))}
              </tr>
              <tr className="hover:bg-orange-50/40 transition-colors text-gray-600">
                <td className="py-2 px-3 text-left">Finance Costs (Interest)</td>
                {quarterly.map((q) => (
                  <td key={q.quarter} className="py-2 px-3 text-right">
                    ₹{q.interest}
                  </td>
                ))}
              </tr>
              <tr className="hover:bg-orange-50/40 transition-colors text-gray-700">
                <td className="py-2 px-3 text-left">Profit Before Tax (PBT)</td>
                {quarterly.map((q) => (
                  <td key={q.quarter} className="py-2 px-3 text-right">
                    ₹{q.pbt.toLocaleString('en-IN')}
                  </td>
                ))}
              </tr>
              <tr className="hover:bg-orange-50/40 transition-colors font-bold text-gray-950 bg-orange-50/30">
                <td className="py-2.5 px-3 text-left">Net Profit (PAT)</td>
                {quarterly.map((q) => (
                  <td key={q.quarter} className="py-2.5 px-3 text-right">
                    ₹{q.netProfit.toLocaleString('en-IN')}
                  </td>
                ))}
              </tr>
              <tr className="hover:bg-orange-50/40 transition-colors text-gray-700 font-medium">
                <td className="py-2 px-3 text-left">Earnings Per Share (EPS in ₹)</td>
                {quarterly.map((q) => (
                  <td key={q.quarter} className="py-2 px-3 text-right">
                    ₹{q.eps.toFixed(2)}
                  </td>
                ))}
              </tr>
              <tr className="hover:bg-orange-50/40 transition-colors text-gray-600">
                <td className="py-2 px-3 text-left">YoY Growth %</td>
                {quarterly.map((q) => (
                  <td
                    key={q.quarter}
                    className={`py-2 px-3 text-right font-bold ${
                      q.yoyGrowth >= 0 ? 'text-emerald-600' : 'text-rose-600'
                    }`}
                  >
                    {q.yoyGrowth >= 0 ? `+${q.yoyGrowth.toFixed(1)}%` : `${q.yoyGrowth.toFixed(1)}%`}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. Industry Peer Comparison Table */}
      <div className="bg-white/85 backdrop-blur-md rounded-2xl p-5 border border-black/5 shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-base font-display font-bold text-gray-950 flex items-center gap-2">
              <Building2 className="w-4 h-4 text-[#F26522]" />
              Industry Peer Benchmark Table
            </h2>
            <p className="text-xs text-gray-500 font-sans mt-0.5">
              Valuation, market capital, quarterly profitability & capital efficiency comparison across sector peers.
            </p>
          </div>
          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-gray-100 text-gray-600">
            Sector Benchmark
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs font-mono">
            <thead>
              <tr className="border-b border-gray-200/80 bg-gray-50/80 text-gray-600 text-right">
                <th className="py-2.5 px-3 text-left font-semibold">Company</th>
                <th className="py-2.5 px-3 font-semibold">CMP (₹)</th>
                <th className="py-2.5 px-3 font-semibold">P/E</th>
                <th className="py-2.5 px-3 font-semibold">Market Cap (₹ Cr)</th>
                <th className="py-2.5 px-3 font-semibold">Div Yield %</th>
                <th className="py-2.5 px-3 font-semibold">NP Qtr (₹ Cr)</th>
                <th className="py-2.5 px-3 font-semibold">Sales Qtr (₹ Cr)</th>
                <th className="py-2.5 px-3 font-semibold">ROCE %</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {peers.map((peer) => {
                const isCurrent = peer.symbol === selectedSymbol;
                return (
                  <tr
                    key={peer.symbol}
                    onClick={() => {
                      setSelectedSymbol(peer.symbol);
                      if (onSelectPeer) onSelectPeer(peer.symbol);
                    }}
                    className={`hover:bg-orange-50/50 cursor-pointer transition-colors text-right ${
                      isCurrent ? 'bg-orange-50/30 font-semibold' : 'text-gray-700'
                    }`}
                  >
                    <td className="py-2.5 px-3 text-left flex items-center gap-2">
                      <span className={`w-1.5 h-1.5 rounded-full ${isCurrent ? 'bg-[#F26522]' : 'bg-gray-300'}`} />
                      <span className={isCurrent ? 'text-[#F26522]' : 'text-gray-900'}>
                        {peer.name}
                      </span>
                      <span className="text-[10px] font-mono text-gray-400">({peer.symbol})</span>
                    </td>
                    <td className="py-2.5 px-3">₹{peer.cmp.toFixed(2)}</td>
                    <td className="py-2.5 px-3">{peer.pe.toFixed(1)}</td>
                    <td className="py-2.5 px-3">₹{peer.marketCapCr.toLocaleString('en-IN')}</td>
                    <td className="py-2.5 px-3 text-emerald-600">{peer.dividendYield.toFixed(2)}%</td>
                    <td className="py-2.5 px-3">₹{peer.netProfitQtrCr.toLocaleString('en-IN')}</td>
                    <td className="py-2.5 px-3">₹{peer.salesQtrCr.toLocaleString('en-IN')}</td>
                    <td className="py-2.5 px-3 font-bold text-emerald-700">{peer.rocePercent.toFixed(1)}%</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

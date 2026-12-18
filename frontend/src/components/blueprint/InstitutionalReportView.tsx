import React, { useState } from 'react';
import { highlightKeywords } from '../../utils/highlightKeywords';
import {
  FileText,
  Award,
  Sparkles,
  Download,
  Bookmark,
  ExternalLink,
  ChevronRight,
  BarChart3,
  Layers,
  ArrowLeft,
} from 'lucide-react';

export interface ReportGraphData {
  title: string;
  subtitle: string;
  graphType: 'MARGINS' | 'REVENUE' | 'DEBT' | 'ASSET_QUALITY' | 'VALUATION';
  unit: string;
  xAxisLabels: string[];
  series: Array<{
    name: string;
    data: number[];
    color: string;
    type?: 'line' | 'bar';
  }>;
}

export interface UnifiedResearchReport {
  reportId: string;
  generatedAt: string;
  company: {
    symbol: string;
    name: string;
    sector: string;
    marketCapCr: number;
    currentPrice: number;
    peRatio: number;
    rocePercent: number;
    exchange: string;
  };
  query: string;
  directQueryAnswer?: string;
  marketStatus?: string;
  quoteTimestamp?: string;
  peerComparisons?: Array<{
    symbol: string;
    name: string;
    sector?: string;
    ltp?: number;
    changePercent?: number;
    previousClose?: number;
    marketCapCr?: number;
    marketStatus?: string;
    latestPeriod?: string;
    revenueCr?: number;
    expensesCr?: number;
    operatingProfitCr?: number;
    opmPercent?: number;
    netProfitCr?: number;
    eps?: number;
    yoyRevenueGrowthPercent?: number;
    yoyPatGrowthPercent?: number;
  }>;
  comparisonInsights?: {
    investmentThesis?: string[];
    keyRiskFactors?: string[];
    marginTrajectory?: string;
    debtAndLiquidityProfile?: string;
    valuationVerdict?: string;
  };
  executiveSummary: {
    title: string;
    analystVerdict: string;
    bulletPoints: string[];
    sentiment: 'BULLISH' | 'NEUTRAL' | 'CAUTIOUS';
    riskRating: 'LOW' | 'MODERATE' | 'ELEVATED';
  };
  graph: ReportGraphData;
  statutoryFilings: Array<{
    docId: string;
    companySymbol?: string;
    title: string;
    fiscalPeriod: string;
    filingDate: string;
    sha256Hash: string;
    bm25Score: number;
    verifiedExcerpt: string;
    section: string;
  }>;
  scrapedExchangeFeeds: {
    bseAnnouncements: Array<{
      headline: string;
      category: string;
      date: string;
      time: string;
      attachmentUrl?: string;
      isPriceSensitive: boolean;
      referenceId: string;
    }>;
    nseCorporateActions: Array<{
      symbol: string;
      series: string;
      actionType: string;
      purpose: string;
      exDate: string;
      recordDate: string;
    }>;
  };
}

interface InstitutionalReportViewProps {
  report: UnifiedResearchReport;
  onBack: () => void;
  onInspectFiling?: (sha256Hash: string) => void;
  onSelectCompanyDossier?: (symbol: string) => void;
}

export const InstitutionalReportView: React.FC<InstitutionalReportViewProps> = ({
  report,
  onBack,
  onInspectFiling,
  onSelectCompanyDossier,
}) => {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [copiedHash, setCopiedHash] = useState<string | null>(null);

  const { company, executiveSummary, graph, statutoryFilings, scrapedExchangeFeeds } = report;
  const peers = report.peerComparisons || [];
  const isMultiCompany = peers.length >= 2;

  // Graph coordinate calculations (supports both positive and negative values such as negative OPM%)
  const width = 800;
  const height = 220;
  const paddingX = 40;
  const paddingY = 30;

  // Calculate global min and max across all series
  const allValues = graph.series.flatMap((s) => s.data);
  const rawMin = allValues.length > 0 ? Math.min(...allValues) : 0;
  const rawMax = allValues.length > 0 ? Math.max(...allValues) : 1;
  const minVal = rawMin < 0 ? Math.floor(rawMin * 1.15) : Math.floor(rawMin * 0.9);
  const maxVal = rawMax < 0 ? Math.ceil(rawMax * 0.85) : Math.ceil(rawMax * 1.1) || 1;
  const range = maxVal - minVal || 1;

  const getX = (idx: number) =>
    paddingX + (idx / Math.max(1, graph.xAxisLabels.length - 1)) * (width - paddingX * 2);

  const getY = (val: number) =>
    height - paddingY - ((val - minVal) / range) * (height - paddingY * 2);

  const copyToClipboard = (hash: string) => {
    navigator.clipboard.writeText(hash);
    setCopiedHash(hash);
    setTimeout(() => setCopiedHash(null), 2000);
  };

  return (
    <div className="space-y-6 animate-fadeIn pb-16 w-full">
      {/* Navigation & Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white/95 backdrop-blur-md p-4 sm:p-5 rounded-2xl border border-black/10 shadow-sm">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="p-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 transition-colors cursor-pointer"
            title="Back to Search"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-orange-100 text-[#F26522] border border-orange-200">
                <Sparkles className="w-3 h-3" />
                Synthesized Research Report
              </span>
              <span className="text-xs font-mono text-gray-500">
                ID: {report.reportId}
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-display font-bold text-gray-950 mt-1">
              {isMultiCompany
                ? peers.map((p) => `${p.name.replace(/\s+Limited$/i, '')} (${p.symbol})`).join(' vs ')
                : `${company.name} (${company.symbol})`}
            </h1>
            <p className="text-xs text-gray-500 font-sans mt-0.5">
              Target Query: <span className="text-gray-900 font-semibold italic">"{report.query}"</span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-center shrink-0">
          {!isMultiCompany && (
            <div className="text-right mr-2 hidden sm:block whitespace-nowrap">
              <span className="text-[10px] font-mono uppercase text-emerald-700 font-bold block whitespace-nowrap">
                {report.marketStatus || 'NSE LAST CLOSE'}
              </span>
              <span className="text-base font-bold font-mono text-gray-950 whitespace-nowrap">
                ₹{company.currentPrice.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </span>
            </div>
          )}
          <button
            type="button"
            onClick={() => window.print()}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-800 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5 text-gray-600" />
            <span>Export PDF</span>
          </button>
          <button
            type="button"
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#F26522] hover:bg-[#e05412] text-white text-xs font-semibold shadow-xs transition-colors cursor-pointer whitespace-nowrap"
          >
            <Bookmark className="w-3.5 h-3.5" />
            <span>Save Finding</span>
          </button>
        </div>
      </div>

      {/* SECTION 1: EXECUTIVE ANALYST SYNTHESIS */}
      <div className="bg-white/95 backdrop-blur-md rounded-2xl border border-black/10 shadow-sm p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-black/5">
          <div className="flex items-center gap-2">
            <Award className="w-5 h-5 text-[#F26522]" />
            <h2 className="text-base sm:text-lg font-bold font-display text-gray-950">
              {executiveSummary.title}
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
              VERDICT: {executiveSummary.sentiment}
            </span>
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold bg-blue-50 text-blue-700 border border-blue-200">
              RISK: {executiveSummary.riskRating}
            </span>
          </div>
        </div>

        {peers.length > 0 && (
          <div className="space-y-3">
            <div className={`grid grid-cols-1 ${peers.length >= 2 ? 'sm:grid-cols-2 lg:grid-cols-' + Math.min(peers.length, 4) : 'sm:grid-cols-3'} gap-2.5`}>
              {peers.map((peer) => (
                <button
                  key={peer.symbol}
                  type="button"
                  onClick={() => onSelectCompanyDossier && onSelectCompanyDossier(peer.symbol)}
                  className="text-left flex flex-col justify-between gap-2 px-4 py-3 rounded-xl bg-slate-50/90 hover:bg-orange-50/60 border border-slate-200/80 hover:border-orange-300 transition-all cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-2 w-full">
                    <div className="min-w-0">
                      <div className="text-xs font-bold font-mono text-slate-900 flex items-center gap-1.5">
                        <span>{peer.symbol}</span>
                        {peer.latestPeriod && (
                          <span className="px-1.5 py-0.5 rounded bg-orange-100 text-[#F26522] text-[10px] font-semibold">
                            {peer.latestPeriod}
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-slate-500 truncate">{peer.name}</div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-sm font-bold font-mono text-slate-950">
                        {peer.ltp ? `₹${peer.ltp.toLocaleString('en-IN', { minimumFractionDigits: 2 })}` : '—'}
                      </div>
                      <div className={`text-[10px] font-mono font-semibold ${(peer.changePercent || 0) >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                        {(peer.changePercent || 0) >= 0 ? '+' : ''}{(peer.changePercent ?? 0).toFixed(2)}% · {peer.marketStatus || 'NSE'}
                      </div>
                    </div>
                  </div>
                  {peer.revenueCr !== undefined && (
                    <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-200/70 text-[11px] font-mono">
                      <div>
                        <span className="text-[9px] text-slate-400 uppercase block">Revenue</span>
                        <span className="font-bold text-slate-900">₹{peer.revenueCr.toLocaleString('en-IN')} Cr</span>
                      </div>
                      <div>
                        <span className="text-[9px] text-slate-400 uppercase block">OPM %</span>
                        <span className={`font-bold ${(peer.opmPercent ?? 0) >= 0 ? 'text-emerald-700' : 'text-rose-600'}`}>
                          {peer.opmPercent !== undefined ? `${peer.opmPercent}%` : '—'}
                        </span>
                      </div>
                      <div>
                        <span className="text-[9px] text-slate-400 uppercase block">Net Profit</span>
                        <span className={`font-bold ${(peer.netProfitCr ?? 0) >= 0 ? 'text-emerald-700' : 'text-rose-600'}`}>
                          {peer.netProfitCr !== undefined
                            ? `${peer.netProfitCr >= 0 ? '₹' : '-₹'}${Math.abs(peer.netProfitCr).toLocaleString('en-IN')} Cr`
                            : '—'}
                        </span>
                      </div>
                    </div>
                  )}
                </button>
              ))}
            </div>

            {isMultiCompany && peers.some((p) => p.revenueCr !== undefined) && (
              <div className="overflow-x-auto rounded-xl border border-slate-200/80 bg-white">
                <table className="w-full text-left text-xs font-mono">
                  <thead className="bg-slate-50 text-[10px] uppercase text-slate-500 border-b border-slate-200/80">
                    <tr>
                      <th className="px-3.5 py-2.5 font-semibold">Listed Equity</th>
                      <th className="px-3.5 py-2.5 text-right font-semibold">CMP (₹)</th>
                      <th className="px-3.5 py-2.5 text-right font-semibold">Quarter</th>
                      <th className="px-3.5 py-2.5 text-right font-semibold">Revenue (₹ Cr)</th>
                      <th className="px-3.5 py-2.5 text-right font-semibold">YoY Rev %</th>
                      <th className="px-3.5 py-2.5 text-right font-semibold">Op. Profit (₹ Cr)</th>
                      <th className="px-3.5 py-2.5 text-right font-semibold">OPM %</th>
                      <th className="px-3.5 py-2.5 text-right font-semibold">Net Profit/Loss</th>
                      <th className="px-3.5 py-2.5 text-right font-semibold">EPS (₹)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {peers.map((p) => (
                      <tr
                        key={p.symbol}
                        onClick={() => onSelectCompanyDossier && onSelectCompanyDossier(p.symbol)}
                        className="hover:bg-orange-50/40 cursor-pointer transition-colors"
                      >
                        <td className="px-3.5 py-2.5 font-bold text-slate-900">
                          {p.symbol}
                          <span className="block font-sans font-normal text-[10px] text-slate-500 truncate max-w-[160px]">{p.name}</span>
                        </td>
                        <td className="px-3.5 py-2.5 text-right font-bold text-slate-950">
                          {p.ltp ? `₹${p.ltp.toLocaleString('en-IN', { minimumFractionDigits: 2 })}` : '—'}
                        </td>
                        <td className="px-3.5 py-2.5 text-right text-slate-600">{p.latestPeriod || '—'}</td>
                        <td className="px-3.5 py-2.5 text-right font-semibold text-slate-900">
                          {p.revenueCr !== undefined ? `₹${p.revenueCr.toLocaleString('en-IN')}` : '—'}
                        </td>
                        <td className="px-3.5 py-2.5 text-right text-emerald-700 font-semibold">
                          {p.yoyRevenueGrowthPercent !== undefined ? `+${p.yoyRevenueGrowthPercent}%` : '—'}
                        </td>
                        <td className={`px-3.5 py-2.5 text-right font-semibold ${(p.operatingProfitCr ?? 0) >= 0 ? 'text-slate-900' : 'text-rose-600'}`}>
                          {p.operatingProfitCr !== undefined ? `₹${p.operatingProfitCr.toLocaleString('en-IN')}` : '—'}
                        </td>
                        <td className={`px-3.5 py-2.5 text-right font-bold ${(p.opmPercent ?? 0) >= 0 ? 'text-emerald-700' : 'text-rose-600'}`}>
                          {p.opmPercent !== undefined ? `${p.opmPercent}%` : '—'}
                        </td>
                        <td className={`px-3.5 py-2.5 text-right font-bold ${(p.netProfitCr ?? 0) >= 0 ? 'text-emerald-700' : 'text-rose-600'}`}>
                          {p.netProfitCr !== undefined ? `${p.netProfitCr >= 0 ? '₹' : '-₹'}${Math.abs(p.netProfitCr).toLocaleString('en-IN')} Cr` : '—'}
                        </td>
                        <td className="px-3.5 py-2.5 text-right text-slate-700">
                          {p.eps !== undefined ? `₹${p.eps}` : '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        <div className="p-4 rounded-xl bg-orange-50/50 border border-orange-200/80 text-xs sm:text-sm text-gray-800 font-sans leading-relaxed">
          <strong className="text-[#F26522] font-semibold">
            Cross-Engine Fundamental Summary:{' '}
          </strong>
          {report.directQueryAnswer || executiveSummary.analystVerdict}
        </div>

        {report.comparisonInsights && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {report.comparisonInsights.marginTrajectory && (
              <div className="p-3.5 rounded-xl bg-slate-50/80 border border-black/5 text-xs space-y-1">
                <div className="text-[10px] font-mono uppercase font-bold text-[#F26522]">Margin Trajectory</div>
                <p className="text-gray-700 leading-relaxed">{report.comparisonInsights.marginTrajectory}</p>
              </div>
            )}
            {report.comparisonInsights.debtAndLiquidityProfile && (
              <div className="p-3.5 rounded-xl bg-slate-50/80 border border-black/5 text-xs space-y-1">
                <div className="text-[10px] font-mono uppercase font-bold text-emerald-700">Debt & Liquidity Profile</div>
                <p className="text-gray-700 leading-relaxed">{report.comparisonInsights.debtAndLiquidityProfile}</p>
              </div>
            )}
            {report.comparisonInsights.keyRiskFactors && report.comparisonInsights.keyRiskFactors.length > 0 && (
              <div className="md:col-span-2 p-3.5 rounded-xl bg-rose-50/40 border border-rose-200/70 text-xs space-y-1.5">
                <div className="text-[10px] font-mono uppercase font-bold text-rose-700">Key Statutory Risk Factors</div>
                <ul className="list-disc pl-4 space-y-1 text-gray-700">
                  {report.comparisonInsights.keyRiskFactors.map((rf, idx) => (
                    <li key={idx}>{rf}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
          {executiveSummary.bulletPoints.map((pt, i) => (
            <div key={i} className="flex items-start gap-2.5 p-3 rounded-xl bg-gray-50/80 border border-black/5 text-xs text-gray-700 leading-normal">
              <span className="w-5 h-5 rounded-full bg-orange-100 text-[#F26522] font-bold text-[11px] flex items-center justify-center shrink-0 mt-0.5">
                {i + 1}
              </span>
              <span>{pt}</span>
            </div>
          ))}
        </div>
      </div>

      {/* SECTION 2: DYNAMIC TOPIC GRAPH (AUTOGENERATED ACCORDING TO USER QUERY) */}
      <div className="bg-white/95 backdrop-blur-md rounded-2xl border border-black/10 shadow-sm p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-black/5">
          <div>
            <div className="flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-[#F26522]" />
              <h3 className="text-base font-bold font-display text-gray-950">
                {graph.title}
              </h3>
              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-orange-50 text-[#F26522] border border-orange-200">
                Topic Specific Visual
              </span>
            </div>
            <p className="text-xs text-gray-500 font-sans mt-0.5">{graph.subtitle}</p>
          </div>

          {/* Legend */}
          <div className="flex items-center gap-3 text-xs">
            {graph.series.map((s) => (
              <div key={s.name} className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full" style={{ backgroundColor: s.color }} />
                <span className="font-semibold text-gray-700 font-sans">{s.name}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Dynamic Interactive SVG Chart */}
        <div className="relative w-full h-56 sm:h-64 overflow-hidden pt-2">
          <svg viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" className="w-full h-full">
            {/* Horizontal Grid lines */}
            <line x1={paddingX} y1={paddingY} x2={width - paddingX} y2={paddingY} stroke="#000000" strokeOpacity="0.04" strokeDasharray="3 3" />
            <line x1={paddingX} y1={height / 2} x2={width - paddingX} y2={height / 2} stroke="#000000" strokeOpacity="0.04" strokeDasharray="3 3" />
            <line x1={paddingX} y1={height - paddingY} x2={width - paddingX} y2={height - paddingY} stroke="#000000" strokeOpacity="0.06" />

            {/* Bars or Lines for each series */}
            {graph.series.map((s) => {
              const points = s.data.map((val, idx) => `${getX(idx)},${getY(val)}`);

              if (s.type === 'bar') {
                const barWidth = 24;
                return (
                  <g key={s.name}>
                    {s.data.map((val, idx) => {
                      const cx = getX(idx);
                      const cy = getY(val);
                      const barH = height - paddingY - cy;
                      return (
                        <rect
                          key={idx}
                          x={cx - barWidth / 2}
                          y={cy}
                          width={barWidth}
                          height={Math.max(0, barH)}
                          fill={s.color}
                          opacity="0.35"
                          rx="4"
                        />
                      );
                    })}
                  </g>
                );
              }

              return (
                <g key={s.name}>
                  {/* Line Stroke */}
                  <path
                    d={`M ${points.join(' L ')}`}
                    fill="none"
                    stroke={s.color}
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />

                  {/* Data Points */}
                  {s.data.map((val, idx) => {
                    const cx = getX(idx);
                    const cy = getY(val);
                    return (
                      <circle
                        key={idx}
                        cx={cx}
                        cy={cy}
                        r="4.5"
                        fill="white"
                        stroke={s.color}
                        strokeWidth="2.5"
                        className="cursor-pointer hover:r-6 transition-all"
                        onMouseEnter={() => setHoveredIndex(idx)}
                        onMouseLeave={() => setHoveredIndex(null)}
                      />
                    );
                  })}
                </g>
              );
            })}

            {/* X-Axis Labels */}
            {graph.xAxisLabels.map((label, idx) => (
              <text
                key={label}
                x={getX(idx)}
                y={height - 8}
                textAnchor="middle"
                fontSize="10"
                fontFamily="ui-monospace, monospace"
                fill="#6B7280"
              >
                {label}
              </text>
            ))}
          </svg>

          {/* Hover Tooltip Overlay */}
          {hoveredIndex !== null && (
            <div
              className="absolute top-2 left-1/2 -translate-x-1/2 bg-gray-950/90 text-white backdrop-blur-md px-3.5 py-2 rounded-xl text-xs font-mono shadow-lg flex items-center gap-3 border border-white/10"
            >
              <span className="font-bold text-orange-400">
                {graph.xAxisLabels[hoveredIndex]}:
              </span>
              {graph.series.map((s) => (
                <span key={s.name} className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full" style={{ backgroundColor: s.color }} />
                  {s.name}: {s.data[hoveredIndex]} {graph.unit}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* SECTION 3: AUTHENTIC DATABASE STATUTORY FILINGS */}
      <div className="bg-white/95 backdrop-blur-md rounded-2xl border border-black/10 shadow-sm p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-black/5">
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-emerald-600" />
            <div>
              <h3 className="text-base font-bold font-display text-gray-950">
                Database Statutory Disclosures & Audited Ind AS Filings
              </h3>
              <p className="text-xs text-gray-500 font-sans mt-0.5">
                Exact passages retrieved via Okapi BM25 ranking with SHA-256 cryptographic proof
              </p>
            </div>
          </div>
          <span className="text-xs font-mono font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
            {statutoryFilings.length} Verified Records
          </span>
        </div>

        <div className="space-y-3.5">
          {statutoryFilings.map((filing) => (
            <div
              key={filing.docId}
              className="p-4 sm:p-5 rounded-xl bg-gray-50/70 border border-black/5 hover:border-orange-300 transition-all space-y-2.5"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 text-xs flex-wrap">
                    {filing.companySymbol && (
                      <span className="px-2 py-0.5 rounded bg-slate-900 text-white font-mono text-[10px] font-bold">
                        {filing.companySymbol}
                      </span>
                    )}
                    <span className="font-bold font-display text-gray-950 text-sm">
                      {filing.title}
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-orange-100 text-[#F26522] font-mono text-[10px] font-bold">
                      {filing.fiscalPeriod}
                    </span>
                    <span className="text-[11px] font-mono text-gray-400">
                      {filing.filingDate}
                    </span>
                  </div>
                  <span className="text-xs font-mono text-gray-500 block mt-0.5">
                    {highlightKeywords(filing.section, report.query)}
                  </span>
                </div>
                <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[11px] font-mono font-bold shrink-0">
                  BM25: {filing.bm25Score.toFixed(2)}
                </span>
              </div>

              <blockquote className="p-3 bg-white rounded-lg border-l-3 border-[#F26522] text-xs text-gray-700 font-sans italic leading-relaxed">
                "{highlightKeywords(filing.verifiedExcerpt, report.query)}"
              </blockquote>

              <div className="flex items-center justify-between pt-1 text-xs">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-mono text-gray-400">SHA-256:</span>
                  <code className="text-[10px] font-mono text-gray-600 bg-black/5 px-2 py-0.5 rounded">
                    {filing.sha256Hash}
                  </code>
                  <button
                    type="button"
                    onClick={() => copyToClipboard(filing.sha256Hash)}
                    className="text-[10px] text-[#F26522] hover:underline cursor-pointer"
                  >
                    {copiedHash === filing.sha256Hash ? 'Copied!' : 'Copy Hash'}
                  </button>
                </div>

                {onInspectFiling && (
                  <button
                    type="button"
                    onClick={() => onInspectFiling(filing.sha256Hash)}
                    className="text-xs font-bold text-[#F26522] hover:underline flex items-center gap-0.5 cursor-pointer"
                  >
                    <span>Inspect Raw Filing</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* SECTION 4: WEB SCRAPED LIVE EXCHANGE DISCLOSURES (BSE & NSE) */}
      <div className="bg-white/95 backdrop-blur-md rounded-2xl border border-black/10 shadow-sm p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-black/5">
          <div className="flex items-center gap-2">
            <Layers className="w-5 h-5 text-[#F26522]" />
            <div>
              <h3 className="text-base font-bold font-display text-gray-950">
                Web-Scraped Public Exchange Feeds (BSE India & NSE India)
              </h3>
              <p className="text-xs text-gray-500 font-sans mt-0.5">
                Ingested concurrently via rate-limited engine (SEBI Regulation 29/30 LODR Submissions)
              </p>
            </div>
          </div>
          <span className="text-xs font-mono font-bold text-[#F26522] bg-orange-50 px-2.5 py-1 rounded-full border border-orange-200">
            Official Public Feeds
          </span>
        </div>

        {/* BSE Announcements List */}
        <div className="space-y-3">
          <h4 className="text-xs font-mono font-bold uppercase text-gray-500 tracking-wider">
            BSE India Corporate Announcements ({scrapedExchangeFeeds.bseAnnouncements.length} Records)
          </h4>
          <div className={`grid grid-cols-1 ${scrapedExchangeFeeds.bseAnnouncements.length >= 2 ? 'md:grid-cols-2' : ''} gap-3`}>
            {scrapedExchangeFeeds.bseAnnouncements.map((ann, idx) => (
              <div
                key={idx}
                className="p-3.5 rounded-xl bg-gray-50/80 border border-black/5 flex flex-col justify-between space-y-2"
              >
                <div>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200">
                      {ann.category}
                    </span>
                    <span className="text-[10px] font-mono text-gray-400">
                      {ann.date} {ann.time}
                    </span>
                  </div>
                  <h5 className="text-xs font-semibold text-gray-900 leading-snug">
                    {ann.headline}
                  </h5>
                </div>
                <div className="flex items-center justify-between pt-1 text-[11px] font-mono text-gray-500 border-t border-black/5">
                  <span>Ref: {ann.referenceId}</span>
                  {ann.attachmentUrl && (
                    <a
                      href={ann.attachmentUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-[#F26522] hover:underline flex items-center gap-1 font-sans font-semibold"
                    >
                      <span>PDF Attachment</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* NSE Corporate Actions List */}
        <div className="pt-2 space-y-3">
          <h4 className="text-xs font-mono font-bold uppercase text-gray-500 tracking-wider">
            NSE India Corporate Actions & Board Resolutions ({scrapedExchangeFeeds.nseCorporateActions.length} Records)
          </h4>
          <div className={`grid grid-cols-1 ${scrapedExchangeFeeds.nseCorporateActions.length >= 2 ? 'md:grid-cols-2' : ''} gap-3`}>
            {scrapedExchangeFeeds.nseCorporateActions.map((action, idx) => (
              <div
                key={idx}
                className="p-3.5 rounded-xl bg-gray-50/80 border border-black/5 flex items-center justify-between gap-2"
              >
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-slate-900 text-white">
                      {action.symbol}
                    </span>
                    <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
                      {action.actionType}
                    </span>
                    <span className="text-xs font-semibold text-gray-900 font-sans">
                      {action.purpose}
                    </span>
                  </div>
                  <div className="text-[10px] font-mono text-gray-500 mt-1">
                    Ex-Date: {action.exDate} · Record Date: {action.recordDate}
                  </div>
                </div>
                <span className="text-xs font-mono font-bold text-gray-700 bg-white px-2.5 py-1 rounded-lg border border-black/5 shrink-0">
                  NSE: {action.series}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

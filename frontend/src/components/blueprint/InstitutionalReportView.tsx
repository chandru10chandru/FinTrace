import React, { useState } from 'react';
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
}

export const InstitutionalReportView: React.FC<InstitutionalReportViewProps> = ({
  report,
  onBack,
  onInspectFiling,
}) => {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [copiedHash, setCopiedHash] = useState<string | null>(null);

  const { company, executiveSummary, graph, statutoryFilings, scrapedExchangeFeeds } = report;

  // Graph coordinate calculations
  const width = 800;
  const height = 220;
  const paddingX = 40;
  const paddingY = 30;

  // Calculate global min and max across all series
  const allValues = graph.series.flatMap((s) => s.data);
  const rawMin = Math.min(...allValues);
  const rawMax = Math.max(...allValues);
  const minVal = Math.floor(rawMin * 0.9);
  const maxVal = Math.ceil(rawMax * 1.1) || 1;
  const range = maxVal - minVal || 1;

  const getX = (idx: number) =>
    paddingX + (idx / (graph.xAxisLabels.length - 1)) * (width - paddingX * 2);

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
              {company.name} ({company.symbol})
            </h1>
            <p className="text-xs text-gray-500 font-sans mt-0.5">
              Target Query: <span className="text-gray-900 font-semibold italic">"{report.query}"</span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-center">
          <div className="text-right mr-2 hidden sm:block">
            <span className="text-[10px] font-mono uppercase text-gray-400 block">AUDITED CMP</span>
            <span className="text-base font-bold font-mono text-gray-950">
              ₹{company.currentPrice.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
            </span>
          </div>
          <button
            type="button"
            onClick={() => window.print()}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-800 text-xs font-semibold transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-gray-600" />
            <span>Export PDF</span>
          </button>
          <button
            type="button"
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#F26522] hover:bg-[#e05412] text-white text-xs font-semibold shadow-xs transition-colors cursor-pointer"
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

        <div className="p-4 rounded-xl bg-orange-50/50 border border-orange-200/80 text-xs sm:text-sm text-gray-800 font-sans leading-relaxed">
          <strong className="text-[#F26522] font-semibold">Analyst Disclosure Synthesis: </strong>
          {executiveSummary.analystVerdict}
        </div>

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
                  <div className="flex items-center gap-2 text-xs">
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
                    {filing.section}
                  </span>
                </div>
                <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[11px] font-mono font-bold shrink-0">
                  BM25: {filing.bm25Score.toFixed(2)}
                </span>
              </div>

              <blockquote className="p-3 bg-white rounded-lg border-l-3 border-[#F26522] text-xs text-gray-700 font-sans italic leading-relaxed">
                "{filing.verifiedExcerpt}"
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
            BSE India Corporate Announcements (Latest 4 Ingested)
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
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
            NSE India Corporate Actions & Board Resolutions
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {scrapedExchangeFeeds.nseCorporateActions.map((action, idx) => (
              <div
                key={idx}
                className="p-3.5 rounded-xl bg-gray-50/80 border border-black/5 flex items-center justify-between"
              >
                <div>
                  <div className="flex items-center gap-2">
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
                <span className="text-xs font-mono font-bold text-gray-700 bg-white px-2.5 py-1 rounded-lg border border-black/5">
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

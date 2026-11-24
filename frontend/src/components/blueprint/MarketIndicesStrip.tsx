import React, { useState } from 'react';
import {
  ArrowUpRight,
  ArrowDownRight,
} from 'lucide-react';

interface IndexMetric {
  id: string;
  name: string;
  exchange: 'BSE' | 'NSE';
  value: number;
  change: number;
  changePercent: number;
  high: number;
  low: number;
  prevClose: number;
  yearHigh: number;
  yearLow: number;
  turnoverCr: number;
  sparkline: number[];
  color: 'emerald' | 'rose' | 'amber';
}

const INDICES_DATA: IndexMetric[] = [
  {
    id: 'SENSEX',
    name: 'S&P BSE Sensex',
    exchange: 'BSE',
    value: 82435.99,
    change: -1483.72,
    changePercent: -1.77,
    high: 83919.71,
    low: 82310.20,
    prevClose: 83919.71,
    yearHigh: 85978.25,
    yearLow: 70230.10,
    turnoverCr: 9420.5,
    sparkline: [83919, 83650, 83400, 83100, 83267, 83050, 82900, 82750, 82550, 82435],
    color: 'rose',
  },
  {
    id: 'NIFTY50',
    name: 'NIFTY 50',
    exchange: 'NSE',
    value: 24350.25,
    change: 60.25,
    changePercent: 0.25,
    high: 24448.00,
    low: 24229.10,
    prevClose: 24290.00,
    yearHigh: 26277.35,
    yearLow: 21285.55,
    turnoverCr: 42180.2,
    sparkline: [24290, 24310, 24340, 24320, 24360, 24345, 24380, 24365, 24370, 24350],
    color: 'emerald',
  },
  {
    id: 'BANKNIFTY',
    name: 'NIFTY Bank',
    exchange: 'NSE',
    value: 52180.40,
    change: 340.50,
    changePercent: 0.66,
    high: 52380.00,
    low: 51890.00,
    prevClose: 51839.90,
    yearHigh: 54467.35,
    yearLow: 44140.20,
    turnoverCr: 21850.8,
    sparkline: [51840, 51920, 52010, 51980, 52090, 52140, 52210, 52190, 52170, 52180],
    color: 'emerald',
  },
  {
    id: 'INDIAVIX',
    name: 'INDIA VIX',
    exchange: 'NSE',
    value: 14.85,
    change: -0.42,
    changePercent: -2.75,
    high: 15.60,
    low: 14.50,
    prevClose: 15.27,
    yearHigh: 24.60,
    yearLow: 10.15,
    turnoverCr: 0,
    sparkline: [15.27, 15.40, 15.10, 14.95, 15.05, 14.90, 14.80, 14.75, 14.82, 14.85],
    color: 'emerald',
  },
];

export const MarketIndicesStrip: React.FC = () => {
  const [selectedIndex, setSelectedIndex] = useState<IndexMetric>(INDICES_DATA[0]);
  const [timeframe, setTimeframe] = useState<'1D' | '1W' | '1M' | '1Y'>('1D');
  const [hoveredValue, setHoveredValue] = useState<number | null>(null);

  const isPositive = selectedIndex.change >= 0;

  // Generate SVG path for chart
  const minVal = Math.min(...selectedIndex.sparkline);
  const maxVal = Math.max(...selectedIndex.sparkline);
  const range = maxVal - minVal || 1;
  const width = 800;
  const height = 180;
  const paddingY = 20;

  const points = selectedIndex.sparkline.map((val, idx) => {
    const x = (idx / (selectedIndex.sparkline.length - 1)) * width;
    const y = height - paddingY - ((val - minVal) / range) * (height - paddingY * 2);
    return `${x},${y}`;
  });

  const linePath = `M ${points.join(' L ')}`;
  const areaPath = `M ${points[0]} L ${points.join(' L ')} L ${width},${height} L 0,${height} Z`;

  return (
    <div className="w-full space-y-4 pt-2">
      {/* Groww / Zerodha-style Index Strip Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {INDICES_DATA.map((idx) => {
          const positive = idx.change >= 0;
          const isSelected = selectedIndex.id === idx.id;

          return (
            <button
              key={idx.id}
              type="button"
              onClick={() => setSelectedIndex(idx)}
              className={`p-3.5 rounded-2xl text-left transition-all cursor-pointer backdrop-blur-md border ${
                isSelected
                  ? 'bg-white shadow-[0_8px_30px_rgba(242,101,34,0.12)] border-[#F26522]/40 ring-1 ring-[#F26522]/30 scale-[1.02]'
                  : 'bg-white/85 hover:bg-white border-black/5 hover:border-black/10 shadow-2xs hover:shadow-xs'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-gray-950 font-display flex items-center gap-1.5">
                  {idx.name}
                  <span className="text-[9px] font-mono font-semibold px-1.5 py-0.2 rounded bg-black/5 text-gray-600">
                    {idx.exchange}
                  </span>
                </span>
                <span className={`text-[10px] font-mono font-bold flex items-center gap-0.5 ${positive ? 'text-emerald-600' : 'text-rose-600'}`}>
                  {positive ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                  {positive ? '+' : ''}{idx.changePercent}%
                </span>
              </div>

              <div className="mt-2 flex items-baseline justify-between">
                <div className="text-base sm:text-lg font-bold font-mono text-gray-950">
                  {idx.value.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </div>
                <div className={`text-[10px] font-mono ${positive ? 'text-emerald-700' : 'text-rose-700'}`}>
                  {positive ? '+' : ''}{idx.change.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </div>
              </div>

              {/* Mini Sparkline */}
              <div className="mt-2 h-7 w-full overflow-hidden">
                <svg viewBox="0 0 100 25" preserveAspectRatio="none" className="w-full h-full">
                  <polyline
                    fill="none"
                    stroke={positive ? '#10B981' : '#F43F5E'}
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    points={idx.sparkline
                      .map((v, i) => {
                        const min = Math.min(...idx.sparkline);
                        const max = Math.max(...idx.sparkline);
                        const r = max - min || 1;
                        const x = (i / (idx.sparkline.length - 1)) * 100;
                        const y = 22 - ((v - min) / r) * 18;
                        return `${x},${y}`;
                      })
                      .join(' ')}
                  />
                </svg>
              </div>
            </button>
          );
        })}
      </div>

      {/* Interactive Growth Trajectory Area Chart (Groww & TradingView-style) */}
      <div className="bg-white/95 backdrop-blur-md rounded-2xl border border-black/10 shadow-sm p-4 sm:p-5 space-y-4">
        {/* Chart Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-black/5">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-white shadow-xs ${
              isPositive ? 'bg-gradient-to-tr from-emerald-500 to-teal-400' : 'bg-gradient-to-tr from-rose-500 to-orange-500'
            }`}>
              {selectedIndex.exchange}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base sm:text-lg font-bold font-display text-gray-950">
                  {selectedIndex.name}
                </h3>
                <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                  Live Exchange Tick
                </span>
              </div>
              <div className="flex items-baseline gap-2 mt-0.5">
                <span className="text-xl sm:text-2xl font-extrabold font-mono text-gray-950">
                  ₹{(hoveredValue || selectedIndex.value).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </span>
                <span className={`text-xs font-mono font-bold flex items-center gap-0.5 ${isPositive ? 'text-emerald-600' : 'text-rose-600'}`}>
                  {isPositive ? <ArrowUpRight className="w-3.5 h-3.5" /> : <ArrowDownRight className="w-3.5 h-3.5" />}
                  {isPositive ? '+' : ''}{selectedIndex.change.toLocaleString('en-IN', { minimumFractionDigits: 2 })} ({isPositive ? '+' : ''}{selectedIndex.changePercent}%)
                </span>
              </div>
            </div>
          </div>

          {/* Timeframe Toggles */}
          <div className="flex items-center gap-1 bg-gray-100 p-1 rounded-xl self-start sm:self-center">
            {(['1D', '1W', '1M', '1Y'] as const).map((tf) => (
              <button
                key={tf}
                type="button"
                onClick={() => setTimeframe(tf)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold font-mono transition-all cursor-pointer ${
                  timeframe === tf
                    ? 'bg-white text-gray-950 shadow-2xs'
                    : 'text-gray-500 hover:text-gray-900'
                }`}
              >
                {tf}
              </button>
            ))}
          </div>
        </div>

        {/* Dynamic SVG Area Chart */}
        <div className="relative w-full h-44 sm:h-52 overflow-hidden">
          <svg viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" className="w-full h-full">
            <defs>
              <linearGradient id={`gradient-${selectedIndex.id}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={isPositive ? '#10B981' : '#F43F5E'} stopOpacity="0.28" />
                <stop offset="70%" stopColor={isPositive ? '#10B981' : '#F43F5E'} stopOpacity="0.04" />
                <stop offset="100%" stopColor={isPositive ? '#10B981' : '#F43F5E'} stopOpacity="0.00" />
              </linearGradient>
            </defs>

            {/* Grid lines */}
            <line x1="0" y1="30" x2={width} y2="30" stroke="#000000" strokeOpacity="0.04" strokeDasharray="4 4" />
            <line x1="0" y1="80" x2={width} y2="80" stroke="#000000" strokeOpacity="0.04" strokeDasharray="4 4" />
            <line x1="0" y1="130" x2={width} y2="130" stroke="#000000" strokeOpacity="0.04" strokeDasharray="4 4" />

            {/* Area Fill */}
            <path d={areaPath} fill={`url(#gradient-${selectedIndex.id})`} />

            {/* Line Stroke */}
            <path
              d={linePath}
              fill="none"
              stroke={isPositive ? '#10B981' : '#F43F5E'}
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* Interactive Data Points */}
            {points.map((pt, idx) => {
              const [cx, cy] = pt.split(',').map(Number);
              const val = selectedIndex.sparkline[idx];
              return (
                <circle
                  key={idx}
                  cx={cx}
                  cy={cy}
                  r="4"
                  className="fill-white cursor-pointer hover:r-6 transition-all"
                  stroke={isPositive ? '#10B981' : '#F43F5E'}
                  strokeWidth="2.5"
                  onMouseEnter={() => setHoveredValue(val)}
                  onMouseLeave={() => setHoveredValue(null)}
                />
              );
            })}
          </svg>
        </div>

        {/* Intraday Stats Bar (Zerodha & Groww Metrics) */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-black/5 text-xs">
          <div className="p-2.5 rounded-xl bg-gray-50/80 border border-black/5">
            <span className="text-[10px] font-mono uppercase text-gray-400 font-semibold">DAY HIGH / LOW</span>
            <div className="text-xs font-mono font-bold text-gray-900 mt-0.5">
              ₹{selectedIndex.high.toLocaleString('en-IN')} / ₹{selectedIndex.low.toLocaleString('en-IN')}
            </div>
          </div>
          <div className="p-2.5 rounded-xl bg-gray-50/80 border border-black/5">
            <span className="text-[10px] font-mono uppercase text-gray-400 font-semibold">PREVIOUS CLOSE</span>
            <div className="text-xs font-mono font-bold text-gray-900 mt-0.5">
              ₹{selectedIndex.prevClose.toLocaleString('en-IN')}
            </div>
          </div>
          <div className="p-2.5 rounded-xl bg-gray-50/80 border border-black/5">
            <span className="text-[10px] font-mono uppercase text-gray-400 font-semibold">52W HIGH / LOW</span>
            <div className="text-xs font-mono font-bold text-gray-900 mt-0.5">
              ₹{selectedIndex.yearHigh.toLocaleString('en-IN')} / ₹{selectedIndex.yearLow.toLocaleString('en-IN')}
            </div>
          </div>
          <div className="p-2.5 rounded-xl bg-gray-50/80 border border-black/5">
            <span className="text-[10px] font-mono uppercase text-gray-400 font-semibold">INDEX TURNOVER</span>
            <div className="text-xs font-mono font-bold text-[#F26522] mt-0.5">
              {selectedIndex.turnoverCr > 0 ? `₹${selectedIndex.turnoverCr.toLocaleString('en-IN')} Cr` : 'Derived Volatility'}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

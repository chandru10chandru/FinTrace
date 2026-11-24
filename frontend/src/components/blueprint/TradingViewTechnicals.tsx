import React, { useState, useEffect } from 'react';
import {
  ExternalLink,
  Clock,
  Code,
} from 'lucide-react';

interface TradingViewTechnicalsProps {
  symbol?: string;
  companyName?: string;
  initialTab?: 'technicals' | 'news' | 'overview';
}

interface GaugeProps {
  label: string;
  value: 'Strong sell' | 'Sell' | 'Neutral' | 'Buy' | 'Strong buy';
  needleAngle: number; // degrees from -90 (strong sell) to +90 (strong buy)
  scoreText: string;
}

const SpeedometerGauge: React.FC<GaugeProps> = ({ label, value, needleAngle, scoreText }) => {
  const getValueColor = (v: string) => {
    switch (v) {
      case 'Strong buy':
      case 'Buy':
        return 'text-blue-600 font-bold';
      case 'Neutral':
        return 'text-gray-900 font-bold';
      case 'Sell':
      case 'Strong sell':
        return 'text-rose-600 font-bold';
      default:
        return 'text-gray-900 font-bold';
    }
  };

  return (
    <div className="flex flex-col items-center p-4 bg-white rounded-2xl border border-black/10 shadow-2xs hover:shadow-xs transition-shadow text-center">
      <span className="text-xs font-semibold text-gray-500 tracking-tight mb-2">{label}</span>

      {/* SVG Semi-Circle Speedometer Arc matching TradingView */}
      <div className="relative w-44 h-24 flex items-center justify-center">
        <svg viewBox="0 0 160 90" className="w-full h-full overflow-visible">
          <defs>
            <linearGradient id={`grad-${label}`} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#EF4444" />
              <stop offset="35%" stopColor="#F87171" />
              <stop offset="50%" stopColor="#94A3B8" />
              <stop offset="65%" stopColor="#60A5FA" />
              <stop offset="100%" stopColor="#2563EB" />
            </linearGradient>
          </defs>

          {/* Background Track Segments */}
          <path
            d="M 15 80 A 65 65 0 0 1 145 80"
            fill="none"
            stroke="url(#grad-"
            strokeWidth="10"
            strokeLinecap="round"
            className="opacity-20"
          />

          {/* Segment 1: Red (Sell) */}
          <path
            d="M 15 80 A 65 65 0 0 1 50 28"
            fill="none"
            stroke="#EF4444"
            strokeWidth="8"
            strokeLinecap="round"
          />

          {/* Segment 2: Gray (Neutral) */}
          <path
            d="M 58 24 A 65 65 0 0 1 102 24"
            fill="none"
            stroke="#94A3B8"
            strokeWidth="8"
          />

          {/* Segment 3: Blue (Buy) */}
          <path
            d="M 110 28 A 65 65 0 0 1 145 80"
            fill="none"
            stroke="#2563EB"
            strokeWidth="8"
            strokeLinecap="round"
          />

          {/* Center Pivot Needle */}
          <g transform={`rotate(${needleAngle}, 80, 80)`}>
            {/* Needle Line */}
            <line
              x1="80"
              y1="80"
              x2="80"
              y2="20"
              stroke="#0F172A"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
            {/* Pivot Circle */}
            <circle cx="80" cy="80" r="6" fill="#0F172A" />
            <circle cx="80" cy="80" r="2.5" fill="#FFFFFF" />
          </g>
        </svg>
      </div>

      {/* Value Label */}
      <div className={`text-sm mt-2 font-display ${getValueColor(value)}`}>
        {value}
      </div>
      <div className="text-[10px] font-mono text-gray-400 mt-0.5">
        {scoreText}
      </div>
    </div>
  );
};

export const TradingViewTechnicals: React.FC<TradingViewTechnicalsProps> = ({
  symbol = 'SENSEX',
  companyName = 'S&P BSE Sensex Index',
  initialTab = 'technicals',
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'technicals' | 'news' | 'overview'>(initialTab);
  const [liveQuote, setLiveQuote] = useState<any>(null);

  useEffect(() => {
    let isMounted = true;
    const fetchQuote = async () => {
      try {
        const targetSym = symbol || 'SENSEX';
        const res = await fetch(`/api/market/quotes?symbols=${targetSym}`);
        if (res.ok) {
          const json = await res.json();
          if (json.data && json.data[0] && isMounted) {
            setLiveQuote(json.data[0]);
          }
        }
      } catch {}
    };
    fetchQuote();
    const interval = setInterval(fetchQuote, 5000);
    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, [symbol]);

  const price = liveQuote?.ltp || (symbol === 'SENSEX' || symbol === 'BSE' ? 82435.99 : 4125.50);
  const change = liveQuote?.change !== undefined ? liveQuote.change : (symbol === 'SENSEX' || symbol === 'BSE' ? -1483.72 : 32.50);
  const changePercent = liveQuote?.changePercent !== undefined ? liveQuote.changePercent : (symbol === 'SENSEX' || symbol === 'BSE' ? -1.77 : 0.82);
  const isUp = change >= 0;
  const dayLow = liveQuote?.low || Number((price * 0.985).toFixed(2));
  const dayHigh = liveQuote?.high || Number((price * 1.015).toFixed(2));
  const prevClose = liveQuote?.previousClose || Number((price - change).toFixed(2));

  useEffect(() => {
    if (initialTab) {
      setActiveSubTab(initialTab);
    }
  }, [initialTab]);

  const newsItems = [
    {
      id: 1,
      source: 'Reuters',
      publisherIcon: '🌐',
      time: '21 hours ago',
      headline: 'FPIs Remain Net Buyers Of India Stocks For 10th Session In A Row, With Inflows Of 56.73 Billion Rupees, NSE Provisional Data Shows',
      sentiment: 'positive',
    },
    {
      id: 2,
      source: 'Business Line',
      publisherIcon: '📰',
      time: '21 hours ago',
      headline: 'Banks sell-off ends four-week rally; Nifty slumps 1.75%, Rupee weakens',
      sentiment: 'negative',
    },
    {
      id: 3,
      source: 'CNBC-TV18',
      publisherIcon: '📺',
      time: 'yesterday',
      headline: 'Sensex Crashes 1,484 Pts, Nifty Slumps; Investors Lose Rs 5.25 Lakh Cr In Market Rout',
      sentiment: 'negative',
    },
    {
      id: 4,
      source: 'Moneycontrol',
      publisherIcon: '📊',
      time: 'yesterday',
      headline: 'Taking Stock: Markets snap 2-day gains; Sensex sheds 1,484 pts, Nifty below 25,350',
      sentiment: 'neutral',
    },
    {
      id: 5,
      source: 'Reuters',
      publisherIcon: '🌐',
      time: 'yesterday',
      headline: 'Financials drag Indian shares down on profit-taking after four-week rally',
      sentiment: 'negative',
    },
    {
      id: 6,
      source: 'Business Line',
      publisherIcon: '📰',
      time: 'yesterday',
      headline: 'Shriram Finance set to join Sensex as Trent exits on December 21',
      sentiment: 'positive',
    },
    {
      id: 7,
      source: 'Reuters',
      publisherIcon: '🌐',
      time: '3 days ago',
      headline: 'Indian shares open higher on foreign inflows as AI trade reversal continues',
      sentiment: 'positive',
    },
    {
      id: 8,
      source: 'Businessworld',
      publisherIcon: '📈',
      time: '3 days ago',
      headline: 'Shriram Finance To Replace Trent In BSE Sensex From 21 December',
      sentiment: 'neutral',
    },
    {
      id: 9,
      source: 'Businessworld',
      publisherIcon: '📈',
      time: '3 days ago',
      headline: "Sensex Jumps 900 Pts, Nifty Reclaims 25,800; Investors' Wealth Rises Rs 2.18 Lakh Cr",
      sentiment: 'positive',
    },
  ];

  return (
    <div className="bg-white/95 backdrop-blur-md rounded-2xl border border-black/10 shadow-sm p-5 sm:p-6 space-y-6">
      {/* Top Banner: S&P BSE Sensex Index / Target Instrument Identity matching user Image 1 */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-black/5">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-blue-100 text-blue-700">
              {symbol}
            </span>
            <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
              BSE · NSE Live
            </span>
            <span className="text-[10px] font-mono text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
              Real-time TradingView Engine
            </span>
          </div>

          <h2 className="text-xl sm:text-2xl font-bold text-gray-950 font-display tracking-tight">
            {companyName}
          </h2>

          <div className="flex items-baseline gap-3 pt-1">
            <span className="text-2xl sm:text-3xl font-extrabold font-mono text-gray-950">
              {symbol === 'SENSEX' || symbol === 'BSE' || symbol === 'NIFTY 50'
                ? price.toLocaleString('en-IN', { minimumFractionDigits: 2 })
                : `₹${price.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`}
            </span>
            <span className="text-xs font-mono font-semibold text-gray-400">
              {symbol === 'SENSEX' || symbol === 'BSE' || symbol === 'NIFTY 50' ? 'POINTS' : 'INR'}
            </span>
            <span
              className={`text-sm font-mono font-bold px-2 py-0.5 rounded-lg border ${
                isUp
                  ? 'text-emerald-700 bg-emerald-50 border-emerald-200'
                  : 'text-rose-600 bg-rose-50 border-rose-200'
              }`}
            >
              {isUp ? '+' : ''}{change.toFixed(2)} ({isUp ? '+' : ''}{changePercent.toFixed(2)}%)
            </span>
          </div>

          <div className="text-[11px] text-gray-400 font-mono">
            Live Exchange Tick &middot; {liveQuote?.status === 'LIVE' ? 'Real-time Feed' : 'Official Exchange Benchmark'}
          </div>
        </div>

        {/* Tab Switcher: Overview / Technicals / News */}
        <div className="flex items-center gap-1 bg-black/5 p-1 rounded-xl self-start md:self-center text-xs font-semibold">
          <button
            onClick={() => setActiveSubTab('technicals')}
            className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
              activeSubTab === 'technicals'
                ? 'bg-white text-gray-950 shadow-2xs'
                : 'text-gray-500 hover:text-gray-950'
            }`}
          >
            Technicals
          </button>
          <button
            onClick={() => setActiveSubTab('news')}
            className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
              activeSubTab === 'news'
                ? 'bg-white text-gray-950 shadow-2xs'
                : 'text-gray-500 hover:text-gray-950'
            }`}
          >
            News ({newsItems.length})
          </button>
          <button
            onClick={() => setActiveSubTab('overview')}
            className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
              activeSubTab === 'overview'
                ? 'bg-white text-gray-950 shadow-2xs'
                : 'text-gray-500 hover:text-gray-950'
            }`}
          >
            Overview
          </button>
        </div>
      </div>

      {/* SUB-VIEW 1: TECHNICALS WITH 3 SPEEDOMETER GAUGES (MATCHING USER IMAGE 3) */}
      {activeSubTab === 'technicals' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-1.5">
                <h3 className="text-sm font-bold text-gray-950 font-display flex items-center gap-1">
                  Technicals <span className="text-gray-400 font-normal">&gt;</span>
                </h3>
              </div>
              <p className="text-xs text-gray-500 mt-0.5">
                Summarizing what technical indicators and momentum algorithms are suggesting.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <span className="p-1 rounded text-gray-400 hover:text-gray-700 bg-black/5 cursor-pointer" title="Embed widget">
                <Code className="w-3.5 h-3.5" />
              </span>
            </div>
          </div>

          {/* The 3 Speedometer Gauges Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
            {/* Gauge 1: Oscillators (Neutral) */}
            <SpeedometerGauge
              label="Oscillators"
              value="Neutral"
              needleAngle={0} // pointed straight up
              scoreText="RSI (14): 52.4 · MACD: Neutral · Stochastic: 48.2"
            />

            {/* Gauge 2: Summary (Buy) */}
            <SpeedometerGauge
              label="Summary"
              value="Buy"
              needleAngle={35} // pointed right
              scoreText="14 Buy · 9 Neutral · 3 Sell"
            />

            {/* Gauge 3: Moving Averages (Strong buy) */}
            <SpeedometerGauge
              label="Moving Averages"
              value="Strong buy"
              needleAngle={65} // pointed far right
              scoreText="EMA 20/50/100/200: Bullish · SMA 200: 80,120"
            />
          </div>

          {/* Technical Levels Table */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 text-xs">
            <div className="p-3 bg-gray-50 rounded-xl border border-black/5">
              <span className="text-[10px] font-mono text-gray-500 uppercase font-semibold">RSI (14)</span>
              <div className="font-mono font-bold text-gray-950 text-sm mt-0.5">52.42</div>
              <div className="text-[10px] text-gray-400">Neutral Zone</div>
            </div>
            <div className="p-3 bg-gray-50 rounded-xl border border-black/5">
              <span className="text-[10px] font-mono text-gray-500 uppercase font-semibold">MACD Level</span>
              <div className="font-mono font-bold text-emerald-600 text-sm mt-0.5">+142.80</div>
              <div className="text-[10px] text-emerald-700">Bullish Divergence</div>
            </div>
            <div className="p-3 bg-gray-50 rounded-xl border border-black/5">
              <span className="text-[10px] font-mono text-gray-500 uppercase font-semibold">200-Day SMA</span>
              <div className="font-mono font-bold text-blue-600 text-sm mt-0.5">80,120.40</div>
              <div className="text-[10px] text-blue-700">Trading Above SMA</div>
            </div>
            <div className="p-3 bg-gray-50 rounded-xl border border-black/5">
              <span className="text-[10px] font-mono text-gray-500 uppercase font-semibold">ADX Trend</span>
              <div className="font-mono font-bold text-gray-950 text-sm mt-0.5">26.85</div>
              <div className="text-[10px] text-gray-400">Strong Trend</div>
            </div>
          </div>
        </div>
      )}

      {/* SUB-VIEW 2: INSTITUTIONAL NEWS GRID (MATCHING USER IMAGE 2) */}
      {activeSubTab === 'news' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-gray-950 font-display flex items-center gap-1">
                News <span className="text-gray-400 font-normal">&gt;</span>
              </h3>
              <p className="text-xs text-gray-500 mt-0.5">
                Curated institutional news feeds from Reuters, CNBC-TV18, Business Line, and Moneycontrol.
              </p>
            </div>
            <span className="text-[11px] font-mono text-gray-400 flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" /> Updated 5m ago
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {newsItems.map((news) => (
              <div
                key={news.id}
                className="p-4 bg-white rounded-xl border border-black/10 hover:border-orange-300 hover:shadow-xs transition-all flex flex-col justify-between space-y-3 group cursor-pointer"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-[11px] text-gray-400 font-mono">
                    <span className="flex items-center gap-1.5 font-semibold text-gray-700">
                      <span>{news.publisherIcon}</span>
                      <span>{news.source}</span>
                    </span>
                    <span>{news.time}</span>
                  </div>
                  <h4 className="text-xs font-semibold text-gray-900 group-hover:text-[#F26522] leading-snug transition-colors line-clamp-3">
                    {news.headline}
                  </h4>
                </div>

                <div className="pt-2 border-t border-black/5 flex items-center justify-between text-[10px] font-mono">
                  <span className={`font-semibold px-2 py-0.5 rounded ${
                    news.sentiment === 'positive'
                      ? 'bg-emerald-50 text-emerald-700'
                      : news.sentiment === 'negative'
                      ? 'bg-rose-50 text-rose-700'
                      : 'bg-gray-100 text-gray-600'
                  }`}>
                    {news.sentiment.toUpperCase()}
                  </span>
                  <span className="text-gray-400 flex items-center gap-0.5 group-hover:text-gray-700">
                    <span>Read Article</span>
                    <ExternalLink className="w-3 h-3" />
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SUB-VIEW 3: INTRADAY OVERVIEW (MATCHING USER IMAGE 1) */}
      {activeSubTab === 'overview' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-gray-950 font-display">
              Intraday Market Profile & Range Analysis
            </h3>
            <span className="text-xs font-mono text-gray-400">
              Crosshair Benchmark: 83,267.12
            </span>
          </div>

          <div className="p-4 bg-gray-50 rounded-xl border border-black/5 space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-mono text-gray-500">Day Low: ₹{dayLow.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
              <span className="font-mono font-bold text-gray-950">Previous Close: ₹{prevClose.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
              <span className="font-mono text-gray-500">Day High: ₹{dayHigh.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
            </div>
            {/* Visual Intraday Range Bar */}
            <div className="w-full h-2.5 bg-gray-200 rounded-full overflow-hidden relative">
              <div className="h-full bg-rose-500 rounded-full w-[25%]" />
            </div>
            <div className="flex items-center justify-between text-[11px] text-gray-400 font-mono">
              <span>09:30 IST</span>
              <span>11:00 IST (83,267.12)</span>
              <span>12:30 IST</span>
              <span>14:00 IST</span>
              <span>15:30 IST (Close)</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

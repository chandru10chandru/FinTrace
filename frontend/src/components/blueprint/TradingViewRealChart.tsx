import React, { useEffect, useRef, useState, memo } from 'react';
import {
  Search,
  Sparkles,
  ShieldCheck,
} from 'lucide-react';

interface TradingViewRealChartProps {
  initialSymbol?: string;
  height?: number | string;
}

const POPULAR_SYMBOLS = [
  { label: 'SENSEX', symbol: 'BSE:SENSEX', exchange: 'BSE' },
  { label: 'NIFTY 50', symbol: 'NSE:NIFTY', exchange: 'NSE' },
  { label: 'HDFC BANK', symbol: 'NSE:HDFCBANK', exchange: 'NSE' },
  { label: 'RELIANCE', symbol: 'NSE:RELIANCE', exchange: 'NSE' },
  { label: 'TCS', symbol: 'NSE:TCS', exchange: 'NSE' },
  { label: 'INFOSYS', symbol: 'NSE:INFY', exchange: 'NSE' },
  { label: 'TATA MOTORS', symbol: 'NSE:TATAMOTORS', exchange: 'NSE' },
  { label: 'SBI', symbol: 'NSE:SBIN', exchange: 'NSE' },
  { label: 'ICICI BANK', symbol: 'NSE:ICICIBANK', exchange: 'NSE' },
];

export const TradingViewRealChart: React.FC<TradingViewRealChartProps> = memo(({
  initialSymbol = 'BSE:SENSEX',
  height = 620,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [currentSymbol, setCurrentSymbol] = useState<string>(
    initialSymbol.includes(':') ? initialSymbol : (initialSymbol === 'SENSEX' ? 'BSE:SENSEX' : `NSE:${initialSymbol}`)
  );
  const [customInput, setCustomInput] = useState<string>('');

  useEffect(() => {
    if (!containerRef.current) return;
    containerRef.current.innerHTML = '';

    const widgetContainer = document.createElement('div');
    widgetContainer.className = 'tradingview-widget-container__widget';
    widgetContainer.style.height = '100%';
    widgetContainer.style.width = '100%';
    containerRef.current.appendChild(widgetContainer);

    const script = document.createElement('script');
    script.src = 'https://s3.tradingview.com/external-embedding/embed-widget-advanced-chart.js';
    script.type = 'text/javascript';
    script.async = true;
    script.innerHTML = JSON.stringify({
      autosize: true,
      symbol: currentSymbol,
      interval: 'D',
      timezone: 'Asia/Kolkata',
      theme: 'light',
      style: '1',
      locale: 'in',
      enable_publishing: false,
      allow_symbol_change: true,
      hide_top_toolbar: false,
      hide_legend: false,
      save_image: true,
      calendar: false,
      hide_volume: false,
      support_host: 'https://www.tradingview.com',
    });

    containerRef.current.appendChild(script);

    return () => {
      if (containerRef.current) {
        containerRef.current.innerHTML = '';
      }
    };
  }, [currentSymbol]);

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customInput.trim()) return;
    const formatted = customInput.trim().toUpperCase();
    const withExchange = formatted.includes(':') ? formatted : `NSE:${formatted}`;
    setCurrentSymbol(withExchange);
    setCustomInput('');
  };

  return (
    <div className="space-y-3 w-full">
      {/* TradingView Real Header & Symbol Switcher */}
      <div className="bg-white/95 backdrop-blur-md rounded-2xl border border-black/10 shadow-sm p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-orange-100 text-[#F26522] border border-orange-200">
              <Sparkles className="w-3.5 h-3.5" />
              TradingView Advanced Engine
            </span>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
              <ShieldCheck className="w-3.5 h-3.5" />
              Live NSE · BSE Feeds
            </span>
            <span className="text-xs font-mono font-bold text-gray-800 bg-gray-100 px-2 py-0.5 rounded-md">
              {currentSymbol}
            </span>
          </div>
          <p className="text-xs text-gray-500 font-sans mt-1">
            Full-featured technical analysis with real-time candlesticks, moving averages, RSI, and drawing tools for any Indian listed security.
          </p>
        </div>

        {/* Custom Stock Search Bar */}
        <form onSubmit={handleCustomSubmit} className="flex items-center gap-2 self-start md:self-center">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={customInput}
              onChange={(e) => setCustomInput(e.target.value)}
              placeholder="Type ANY ticker (e.g. ZOMATO, BEL, BSE)..."
              className="pl-8 pr-3 py-1.5 text-xs bg-gray-50 border border-black/10 rounded-xl focus:outline-none focus:border-[#F26522] w-64 font-mono font-medium"
            />
          </div>
          <button
            type="submit"
            className="px-3 py-1.5 bg-[#F26522] text-white rounded-xl text-xs font-bold hover:bg-[#e05412] transition-colors cursor-pointer"
          >
            Chart
          </button>
        </form>
      </div>

      {/* Quick Symbol Pills */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
        <span className="text-[11px] font-mono text-gray-400 font-semibold mr-1 uppercase">QUICK ACCESS:</span>
        {POPULAR_SYMBOLS.map((s) => (
          <button
            key={s.symbol}
            type="button"
            onClick={() => setCurrentSymbol(s.symbol)}
            className={`px-3 py-1 rounded-full text-xs font-bold font-mono transition-all cursor-pointer whitespace-nowrap ${
              currentSymbol === s.symbol
                ? 'bg-[#F26522] text-white shadow-xs'
                : 'bg-white hover:bg-gray-100 text-gray-700 border border-black/5'
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>

      {/* Real TradingView Embedded Widget Container */}
      <div
        className="tradingview-widget-container rounded-2xl overflow-hidden border border-black/10 shadow-sm bg-white"
        style={{ height: typeof height === 'number' ? `${height}px` : height, width: '100%' }}
        ref={containerRef}
      />
    </div>
  );
});

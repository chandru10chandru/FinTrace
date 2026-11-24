import React from 'react';
import { ArrowUpRight, ArrowDownRight } from 'lucide-react';

export interface TickerStock {
  symbol: string;
  name: string;
  cmp: number;
  change: number;
  changePercent: number;
  exchange: 'NSE' | 'BSE';
}

export const TICKER_STOCKS: TickerStock[] = [
  { symbol: 'RELIANCE', name: 'Reliance Industries', cmp: 1274.50, change: 15.20, changePercent: 1.21, exchange: 'NSE' },
  { symbol: 'TCS', name: 'Tata Consultancy Services', cmp: 4125.80, change: -16.50, changePercent: -0.40, exchange: 'NSE' },
  { symbol: 'HDFCBANK', name: 'HDFC Bank Ltd', cmp: 1745.20, change: 13.80, changePercent: 0.80, exchange: 'NSE' },
  { symbol: 'INFY', name: 'Infosys Limited', cmp: 1892.40, change: 27.90, changePercent: 1.50, exchange: 'NSE' },
  { symbol: 'ICICIBANK', name: 'ICICI Bank Ltd', cmp: 1265.10, change: 7.55, changePercent: 0.60, exchange: 'NSE' },
  { symbol: 'BHARTIARTL', name: 'Bharti Airtel Ltd', cmp: 1680.00, change: 34.50, changePercent: 2.10, exchange: 'NSE' },
  { symbol: 'SBIN', name: 'State Bank of India', cmp: 845.30, change: -5.95, changePercent: -0.70, exchange: 'NSE' },
  { symbol: 'ITC', name: 'ITC Limited', cmp: 475.20, change: 1.40, changePercent: 0.30, exchange: 'NSE' },
  { symbol: 'LT', name: 'Larsen & Toubro Ltd', cmp: 3620.00, change: 50.00, changePercent: 1.40, exchange: 'NSE' },
  { symbol: 'TATAMOTORS', name: 'Tata Motors Ltd', cmp: 990.40, change: 22.30, changePercent: 2.30, exchange: 'NSE' },
  { symbol: 'MARUTI', name: 'Maruti Suzuki India', cmp: 11450.00, change: -23.00, changePercent: -0.20, exchange: 'NSE' },
  { symbol: 'SUNPHARMA', name: 'Sun Pharma Ltd', cmp: 1780.00, change: 15.90, changePercent: 0.90, exchange: 'NSE' },
  { symbol: 'BAJFINANCE', name: 'Bajaj Finance Ltd', cmp: 6920.00, change: -77.50, changePercent: -1.11, exchange: 'NSE' },
  { symbol: 'TITAN', name: 'Titan Company Ltd', cmp: 3410.00, change: 17.00, changePercent: 0.50, exchange: 'NSE' },
  { symbol: 'ADANIENT', name: 'Adani Enterprises', cmp: 2890.00, change: 52.00, changePercent: 1.83, exchange: 'NSE' },
  { symbol: 'NTPC', name: 'NTPC Limited', cmp: 395.20, change: 4.80, changePercent: 1.23, exchange: 'NSE' },
  { symbol: 'ONGC', name: 'Oil & Natural Gas Corp', cmp: 254.10, change: -2.10, changePercent: -0.82, exchange: 'NSE' },
  { symbol: 'KOTAKBANK', name: 'Kotak Mahindra Bank', cmp: 1760.50, change: 8.80, changePercent: 0.50, exchange: 'NSE' },
  { symbol: 'WIPRO', name: 'Wipro Limited', cmp: 545.60, change: 6.20, changePercent: 1.15, exchange: 'NSE' },
  { symbol: 'AXISBANK', name: 'Axis Bank Ltd', cmp: 1180.00, change: -8.40, changePercent: -0.71, exchange: 'NSE' },
];

interface RunningTickerTapeProps {
  onSelectStock?: (symbol: string) => void;
}

export const RunningTickerTape: React.FC<RunningTickerTapeProps> = ({ onSelectStock }) => {
  // Duplicate for seamless endless loop
  const displayItems = [...TICKER_STOCKS, ...TICKER_STOCKS];

  return (
    <div className="relative w-full overflow-hidden bg-white/70 backdrop-blur-md border-y border-black/5 py-2 z-20 group">
      {/* Subtle Side Fade Gradients */}
      <div className="absolute left-0 top-0 bottom-0 w-16 bg-gradient-to-r from-white via-white/80 to-transparent z-10 pointer-events-none" />
      <div className="absolute right-0 top-0 bottom-0 w-16 bg-gradient-to-l from-white via-white/80 to-transparent z-10 pointer-events-none" />

      {/* Marquee Track */}
      <div className="flex items-center gap-6 whitespace-nowrap animate-marquee group-hover:[animation-play-state:paused]">
        {displayItems.map((stock, idx) => {
          const isUp = stock.change >= 0;
          return (
            <button
              key={`${stock.symbol}-${idx}`}
              onClick={() => onSelectStock && onSelectStock(stock.symbol)}
              type="button"
              className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-black/[0.03] hover:bg-orange-50 border border-black/5 hover:border-orange-300 transition-all cursor-pointer group/item shrink-0 text-left"
              title={`Click to Dock ${stock.symbol} in 3D Search`}
            >
              <span className="font-mono text-xs font-bold text-gray-900 group-hover/item:text-[#F26522] transition-colors">
                {stock.symbol}
              </span>
              <span className="font-mono text-xs text-gray-700 font-semibold">
                ₹{stock.cmp.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </span>
              <span
                className={`inline-flex items-center gap-0.5 text-[11px] font-mono font-bold px-1.5 py-0.5 rounded ${
                  isUp ? 'text-emerald-700 bg-emerald-100/70' : 'text-rose-700 bg-rose-100/70'
                }`}
              >
                {isUp ? (
                  <ArrowUpRight className="w-3 h-3 text-emerald-600 stroke-[2.5]" />
                ) : (
                  <ArrowDownRight className="w-3 h-3 text-rose-600 stroke-[2.5]" />
                )}
                {isUp ? '+' : ''}{stock.changePercent.toFixed(2)}%
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

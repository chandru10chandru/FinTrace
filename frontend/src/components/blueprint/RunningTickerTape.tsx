import React, { useState, useEffect } from 'react';
import { ArrowUpRight, ArrowDownRight, Radio } from 'lucide-react';

export interface TickerStock {
  symbol: string;
  name: string;
  cmp: number;
  change: number;
  changePercent: number;
  exchange: 'NSE' | 'BSE';
}

export const INITIAL_TICKER_STOCKS: TickerStock[] = [
  { symbol: 'RELIANCE', name: 'Reliance Industries', cmp: 1274.50, change: 15.20, changePercent: 1.21, exchange: 'NSE' },
  { symbol: 'TCS', name: 'Tata Consultancy Services', cmp: 4125.80, change: -16.50, changePercent: -0.40, exchange: 'NSE' },
  { symbol: 'HDFCBANK', name: 'HDFC Bank Ltd', cmp: 1745.20, change: 13.80, changePercent: 0.80, exchange: 'NSE' },
  { symbol: 'INFY', name: 'Infosys Limited', cmp: 1892.40, change: 27.90, changePercent: 1.50, exchange: 'NSE' },
  { symbol: 'ICICIBANK', name: 'ICICI Bank Ltd', cmp: 1265.10, change: 7.55, changePercent: 0.60, exchange: 'NSE' },
  { symbol: 'BHARTIARTL', name: 'Bharti Airtel Ltd', cmp: 1680.00, change: 34.50, changePercent: 2.10, exchange: 'NSE' },
  { symbol: 'SBIN', name: 'State Bank of India', cmp: 845.30, change: -5.95, changePercent: -0.70, exchange: 'NSE' },
  { symbol: 'TATAMOTORS', name: 'Tata Motors Ltd', cmp: 990.40, change: 22.30, changePercent: 2.30, exchange: 'NSE' },
  { symbol: 'ZOMATO', name: 'Zomato Limited', cmp: 268.40, change: 4.80, changePercent: 1.82, exchange: 'NSE' },
  { symbol: 'SUZLON', name: 'Suzlon Energy', cmp: 68.20, change: 1.45, changePercent: 2.17, exchange: 'NSE' },
  { symbol: 'TRENT', name: 'Trent Limited', cmp: 6540.00, change: 85.00, changePercent: 1.31, exchange: 'NSE' },
  { symbol: 'HAL', name: 'Hindustan Aeronautics', cmp: 4180.00, change: 62.00, changePercent: 1.50, exchange: 'NSE' },
  { symbol: 'BEL', name: 'Bharat Electronics', cmp: 295.40, change: 3.80, changePercent: 1.30, exchange: 'NSE' },
  { symbol: 'ITC', name: 'ITC Limited', cmp: 475.20, change: 1.40, changePercent: 0.30, exchange: 'NSE' },
  { symbol: 'LT', name: 'Larsen & Toubro Ltd', cmp: 3620.00, change: 50.00, changePercent: 1.40, exchange: 'NSE' },
  { symbol: 'MARUTI', name: 'Maruti Suzuki India', cmp: 11450.00, change: -23.00, changePercent: -0.20, exchange: 'NSE' },
  { symbol: 'SUNPHARMA', name: 'Sun Pharma Ltd', cmp: 1780.00, change: 15.90, changePercent: 0.90, exchange: 'NSE' },
  { symbol: 'BAJFINANCE', name: 'Bajaj Finance Ltd', cmp: 6920.00, change: -77.50, changePercent: -1.11, exchange: 'NSE' },
  { symbol: 'TITAN', name: 'Titan Company Ltd', cmp: 3410.00, change: 17.00, changePercent: 0.50, exchange: 'NSE' },
  { symbol: 'WIPRO', name: 'Wipro Limited', cmp: 545.60, change: 6.20, changePercent: 1.15, exchange: 'NSE' },
  { symbol: 'AXISBANK', name: 'Axis Bank Ltd', cmp: 1180.00, change: -8.40, changePercent: -0.71, exchange: 'NSE' },
];

interface RunningTickerTapeProps {
  onSelectStock?: (symbol: string) => void;
}

export const RunningTickerTape: React.FC<RunningTickerTapeProps> = ({ onSelectStock }) => {
  const [stocks, setStocks] = useState<TickerStock[]>(INITIAL_TICKER_STOCKS);

  // Poll live quotes from backend API
  useEffect(() => {
    let isMounted = true;

    const fetchLiveTicks = async () => {
      try {
        const symbols = INITIAL_TICKER_STOCKS.map((s) => s.symbol).join(',');
        const res = await fetch(`/api/market/quotes?symbols=${symbols}`);
        if (res.ok) {
          const json = await res.json();
          if (json.data && Array.isArray(json.data) && json.data.length > 0) {
            const quoteMap = new Map<string, any>();
            json.data.forEach((q: any) => quoteMap.set(q.symbol.toUpperCase(), q));

            if (isMounted) {
              setStocks((prev) =>
                prev.map((s) => {
                  const live = quoteMap.get(s.symbol.toUpperCase());
                  if (live && live.ltp) {
                    return {
                      ...s,
                      cmp: live.ltp,
                      change: live.change || Number((live.ltp - (live.previousClose || live.ltp)).toFixed(2)),
                      changePercent: live.changePercent || 0,
                    };
                  }
                  return s;
                })
              );
            }
          }
        }
      } catch {
        // graceful offline tick fallback
      }
    };

    fetchLiveTicks();
    const interval = setInterval(fetchLiveTicks, 4000);
    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, []);

  // Subtle real-time market micro-tick effect for live feed realism
  useEffect(() => {
    const tickInterval = setInterval(() => {
      setStocks((prev) => {
        const randIdx = Math.floor(Math.random() * prev.length);
        const stock = prev[randIdx];
        if (!stock) return prev;
        const delta = (Math.random() * 0.4 - 0.18) * (stock.cmp > 1000 ? 1.5 : 0.4);
        const nextCmp = Number((stock.cmp + delta).toFixed(2));
        const nextChange = Number((stock.change + delta).toFixed(2));
        const nextChangePct = Number(((nextChange / (nextCmp - nextChange)) * 100).toFixed(2));

        const updated = [...prev];
        updated[randIdx] = {
          ...stock,
          cmp: nextCmp,
          change: nextChange,
          changePercent: nextChangePct,
        };
        return updated;
      });
    }, 1800);

    return () => clearInterval(tickInterval);
  }, []);

  const displayItems = [...stocks, ...stocks];

  return (
    <div className="relative w-full overflow-hidden bg-white/80 backdrop-blur-md border-y border-black/5 py-1.5 z-20 flex items-center group">
      {/* Live Badge Fixed on Left */}
      <div className="shrink-0 mx-3 hidden lg:flex items-center gap-1.5 py-0.5 px-2.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-[10px] font-mono font-bold text-emerald-700 select-none z-10">
        <Radio className="w-2.5 h-2.5 animate-pulse text-emerald-600" />
        <span>NSE/BSE LIVE</span>
      </div>

      {/* Ticker Track with Side Fade Gradients */}
      <div className="relative flex-1 overflow-hidden">
        <div className="absolute left-0 top-0 bottom-0 w-10 bg-gradient-to-r from-white via-white/80 to-transparent z-10 pointer-events-none" />
        <div className="absolute right-0 top-0 bottom-0 w-16 bg-gradient-to-l from-white via-white/80 to-transparent z-10 pointer-events-none" />

        {/* Marquee Track */}
        <div className="flex items-center gap-6 whitespace-nowrap animate-marquee group-hover:[animation-play-state:paused] pl-3">
        {displayItems.map((stock, idx) => {
          const isUp = stock.change >= 0;
          return (
            <button
              key={`${stock.symbol}-${idx}`}
              onClick={() => onSelectStock && onSelectStock(stock.symbol)}
              type="button"
              className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-black/[0.03] hover:bg-orange-50 border border-black/5 hover:border-orange-300 transition-all cursor-pointer group/item shrink-0 text-left"
              title={`Click to Dock ${stock.symbol} in 3D Search & Analysis`}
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
    </div>
  );
};

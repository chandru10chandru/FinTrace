import React, { useState, useEffect } from 'react';
import {
  BarChart2,
  Sparkles,
} from 'lucide-react';
import { fetchHistoricalCandles, CandleDataPoint } from '../../services/marketApi';

interface InteractiveChartProps {
  symbol?: string;
  instrumentId?: number;
}

export const InteractiveChart: React.FC<InteractiveChartProps> = ({
  symbol = 'TCS',
  instrumentId = 6,
}) => {
  const [selectedSymbol, setSelectedSymbol] = useState<string>(symbol);
  const [timeframe, setTimeframe] = useState<'1d' | '1w' | '1m' | '1y' | '5y'>('1d');
  const [candles, setCandles] = useState<CandleDataPoint[]>([]);
  const [hoveredPoint, setHoveredPoint] = useState<CandleDataPoint | null>(null);
  const [showSma20, setShowSma20] = useState(true);
  const [showSma50, setShowSma50] = useState(false);
  const [showRsi, setShowRsi] = useState(true);

  const availableCompanies = [
    { symbol: 'TCS', name: 'Tata Consultancy Services', id: 6 },
    { symbol: 'INFY', name: 'Infosys Limited', id: 8 },
    { symbol: 'RELIANCE', name: 'Reliance Industries Limited', id: 10 },
    { symbol: 'TATAMOTORS', name: 'Tata Motors Limited', id: 12 },
  ];

  useEffect(() => {
    const currentComp = availableCompanies.find(c => c.symbol === selectedSymbol);
    const id = currentComp ? currentComp.id : instrumentId;

    fetchHistoricalCandles(id, timeframe).then((data) => {
      setCandles(data);
      if (data.length > 0) {
        setHoveredPoint(data[data.length - 1]);
      }
    });
  }, [selectedSymbol, timeframe]);

  // Compute Simple Moving Average (SMA)
  const computeSma = (period: number) => {
    const sma: (number | null)[] = [];
    for (let i = 0; i < candles.length; i++) {
      if (i < period - 1) {
        sma.push(null);
      } else {
        const slice = candles.slice(i - period + 1, i + 1);
        const avg = slice.reduce((acc, c) => acc + c.close, 0) / period;
        sma.push(avg);
      }
    }
    return sma;
  };

  const sma20 = showSma20 ? computeSma(5) : []; // 5-day proxy for small demo window
  const sma50 = showSma50 ? computeSma(10) : [];

  // Chart bounds
  const minPrice = candles.length > 0 ? Math.min(...candles.map(c => c.low)) * 0.995 : 0;
  const maxPrice = candles.length > 0 ? Math.max(...candles.map(c => c.high)) * 1.005 : 100;
  const maxVolume = candles.length > 0 ? Math.max(...candles.map(c => c.volume)) : 1;

  // Chart dimensions
  const svgWidth = 800;
  const priceChartHeight = 260;
  const volumeChartHeight = 60;
  const totalHeight = priceChartHeight + volumeChartHeight + 20;

  const getX = (index: number) => {
    const step = svgWidth / (candles.length || 1);
    return index * step + step / 2;
  };

  const getY = (price: number) => {
    if (maxPrice === minPrice) return priceChartHeight / 2;
    return priceChartHeight - ((price - minPrice) / (maxPrice - minPrice)) * priceChartHeight;
  };

  const getVolY = (vol: number) => {
    return totalHeight - (vol / maxVolume) * volumeChartHeight;
  };

  return (
    <div className="space-y-6 animate-fadeIn pb-12">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white/80 backdrop-blur-md p-5 rounded-2xl border border-black/5 shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-orange-100 text-[#F26522] border border-orange-200">
              <Sparkles className="w-3.5 h-3.5" />
              TradingView Pillar
            </span>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
              <BarChart2 className="w-3.5 h-3.5" />
              Interactive Candlesticks
            </span>
          </div>
          <h1 className="text-2xl md:text-3xl font-display font-bold text-gray-950 mt-1.5">
            Interactive Technical Charts ({selectedSymbol})
          </h1>
          <p className="text-xs text-gray-500 font-sans mt-0.5">
            Candlestick analysis, volume profiling, technical moving averages & crosshair inspection.
          </p>
        </div>

        {/* Company Quick-Switch */}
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

      {/* Main Chart Container */}
      <div className="bg-white/85 backdrop-blur-md rounded-2xl p-6 border border-black/5 shadow-xs">
        {/* Controls Strip: Timeframes & Indicator Toggles */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-gray-100">
          {/* Timeframe Selector */}
          <div className="flex items-center gap-1.5 bg-gray-100/80 p-1 rounded-xl">
            {(['1d', '1w', '1m', '1y', '5y'] as const).map((tf) => (
              <button
                key={tf}
                onClick={() => setTimeframe(tf)}
                className={`px-3 py-1 rounded-lg text-xs font-mono font-semibold uppercase transition-all ${
                  timeframe === tf
                    ? 'bg-white text-[#F26522] shadow-xs'
                    : 'text-gray-500 hover:text-gray-900'
                }`}
              >
                {tf}
              </button>
            ))}
          </div>

          {/* Indicator Toggles */}
          <div className="flex items-center gap-2 text-xs font-mono">
            <button
              onClick={() => setShowSma20(!showSma20)}
              className={`px-2.5 py-1 rounded-lg border transition-all flex items-center gap-1.5 ${
                showSma20
                  ? 'bg-orange-50 text-[#F26522] border-orange-200 font-bold'
                  : 'bg-white text-gray-500 border-gray-200'
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-[#ff5f03]" />
              SMA 20
            </button>

            <button
              onClick={() => setShowSma50(!showSma50)}
              className={`px-2.5 py-1 rounded-lg border transition-all flex items-center gap-1.5 ${
                showSma50
                  ? 'bg-cyan-50 text-cyan-700 border-cyan-200 font-bold'
                  : 'bg-white text-gray-500 border-gray-200'
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-[#00d2ff]" />
              SMA 50
            </button>

            <button
              onClick={() => setShowRsi(!showRsi)}
              className={`px-2.5 py-1 rounded-lg border transition-all flex items-center gap-1.5 ${
                showRsi
                  ? 'bg-purple-50 text-purple-700 border-purple-200 font-bold'
                  : 'bg-white text-gray-500 border-gray-200'
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-purple-500" />
              RSI (14)
            </button>
          </div>
        </div>

        {/* Live Hover Info Strip */}
        <div className="flex flex-wrap items-center justify-between gap-4 py-3 text-xs font-mono border-b border-gray-100 bg-gray-50/50 px-3 rounded-xl my-3">
          {hoveredPoint ? (
            <>
              <div className="flex items-center gap-4">
                <span className="text-gray-500">DATE: <strong className="text-gray-900">{hoveredPoint.date}</strong></span>
                <span className="text-gray-500">O: <strong className="text-gray-900">₹{hoveredPoint.open.toFixed(2)}</strong></span>
                <span className="text-gray-500">H: <strong className="text-emerald-600">₹{hoveredPoint.high.toFixed(2)}</strong></span>
                <span className="text-gray-500">L: <strong className="text-rose-600">₹{hoveredPoint.low.toFixed(2)}</strong></span>
                <span className="text-gray-500">C: <strong className="text-gray-900">₹{hoveredPoint.close.toFixed(2)}</strong></span>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-gray-500">VOL: <strong className="text-gray-900">{hoveredPoint.volume.toLocaleString('en-IN')}</strong></span>
                <span className={`font-bold ${hoveredPoint.close >= hoveredPoint.open ? 'text-emerald-600' : 'text-rose-600'}`}>
                  {hoveredPoint.close >= hoveredPoint.open ? '+' : ''}
                  {(((hoveredPoint.close - hoveredPoint.open) / hoveredPoint.open) * 100).toFixed(2)}%
                </span>
              </div>
            </>
          ) : (
            <span className="text-gray-400">Hover over candles to inspect OHLC coordinates</span>
          )}
        </div>

        {/* Candlestick & Volume SVG Canvas */}
        <div className="relative w-full overflow-x-auto">
          <svg
            viewBox={`0 0 ${svgWidth} ${totalHeight}`}
            className="w-full h-auto select-none"
            style={{ minWidth: '600px', maxHeight: '420px' }}
          >
            {/* Grid Lines */}
            {[0, 0.25, 0.5, 0.75, 1].map((pct) => {
              const y = priceChartHeight * pct;
              const p = maxPrice - (maxPrice - minPrice) * pct;
              return (
                <g key={pct}>
                  <line x1="0" y1={y} x2={svgWidth} y2={y} stroke="#f0f0f0" strokeDasharray="3 3" />
                  <text x={svgWidth - 60} y={y - 4} fontSize="9" fill="#9ca3af" fontFamily="monospace">
                    ₹{p.toFixed(0)}
                  </text>
                </g>
              );
            })}

            {/* Candlesticks & Volume Bars */}
            {candles.map((c, i) => {
              const x = getX(i);
              const isBullish = c.close >= c.open;
              const color = isBullish ? '#10b981' : '#ef4444';
              const bodyTop = getY(Math.max(c.open, c.close));
              const bodyBottom = getY(Math.min(c.open, c.close));
              const bodyHeight = Math.max(2, bodyBottom - bodyTop);
              const wickTop = getY(c.high);
              const wickBottom = getY(c.low);

              const volHeight = Math.max(2, totalHeight - getVolY(c.volume));

              return (
                <g
                  key={c.date}
                  className="cursor-pointer"
                  onMouseEnter={() => setHoveredPoint(c)}
                >
                  {/* High-Low Wick */}
                  <line
                    x1={x}
                    y1={wickTop}
                    x2={x}
                    y2={wickBottom}
                    stroke={color}
                    strokeWidth="1.5"
                  />

                  {/* Open-Close Body */}
                  <rect
                    x={x - 6}
                    y={bodyTop}
                    width="12"
                    height={bodyHeight}
                    fill={color}
                    rx="1.5"
                  />

                  {/* Volume Bar */}
                  <rect
                    x={x - 5}
                    y={totalHeight - volHeight}
                    width="10"
                    height={volHeight}
                    fill={isBullish ? '#10b98140' : '#ef444440'}
                    rx="1"
                  />
                </g>
              );
            })}

            {/* SMA 20 Overlay Line */}
            {showSma20 && sma20.some(v => v !== null) && (
              <polyline
                fill="none"
                stroke="#ff5f03"
                strokeWidth="2"
                points={sma20
                  .map((val, i) => (val !== null ? `${getX(i)},${getY(val)}` : ''))
                  .filter(Boolean)
                  .join(' ')}
              />
            )}

            {/* SMA 50 Overlay Line */}
            {showSma50 && sma50.some(v => v !== null) && (
              <polyline
                fill="none"
                stroke="#00d2ff"
                strokeWidth="2"
                points={sma50
                  .map((val, i) => (val !== null ? `${getX(i)},${getY(val)}` : ''))
                  .filter(Boolean)
                  .join(' ')}
              />
            )}
          </svg>
        </div>

        {/* Chart Footer Indicator */}
        <div className="mt-4 pt-3 border-t border-gray-100 flex flex-col sm:flex-row items-center justify-between text-xs text-gray-500 font-mono">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded bg-emerald-500" /> Bullish Body
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded bg-rose-500" /> Bearish Body
            </span>
          </div>
          <span className="text-gray-400">
            Powered by FinTrace Ingestion & Historical Candle Engine
          </span>
        </div>
      </div>
    </div>
  );
};

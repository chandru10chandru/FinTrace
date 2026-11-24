import crypto from 'crypto';
import fs from 'fs';
import { MarketBar } from '../../contracts/MarketDataTypes.js';
import { CandleValidator } from '../../validation/CandleValidator.js';

export interface UDiFFRecord {
  tradeDate: string;
  symbol: string;
  series: string;
  isin: string;
  open: number;
  high: number;
  low: number;
  close: number;
  last: number;
  previousClose: number;
  totalVolume: number;
  totalTurnover: number;
}

export class NseUDiFFParser {
  /**
   * Parse CSV lines of NSE UDiFF (Universal Data Interchange Format Framework) Bhavcopy
   * Effective since July 8, 2024
   */
  public static parseCsv(csvContent: string): { records: UDiFFRecord[]; checksum: string } {
    const checksum = crypto.createHash('sha256').update(csvContent).digest('hex');
    const lines = csvContent.split(/\r?\n/).filter(line => line.trim().length > 0);
    if (lines.length <= 1) return { records: [], checksum };

    const header = lines[0].split(',').map(h => h.trim().replace(/^"|"$/g, ''));
    
    // Support both standardized UDiFF names and common aliases
    const colIndex = {
      tradeDate: header.findIndex(h => /TradDt|TIMESTAMP|DATE/i.test(h)),
      symbol: header.findIndex(h => /TckrSymb|SYMBOL/i.test(h)),
      series: header.findIndex(h => /SctySrs|SERIES/i.test(h)),
      isin: header.findIndex(h => /ISIN|FinInstrmId/i.test(h)),
      open: header.findIndex(h => /OpnPric|OPEN/i.test(h)),
      high: header.findIndex(h => /HghPric|HIGH/i.test(h)),
      low: header.findIndex(h => /LwPric|LOW/i.test(h)),
      close: header.findIndex(h => /ClsPric|CLOSE/i.test(h)),
      last: header.findIndex(h => /LastPric|LAST/i.test(h)),
      prevClose: header.findIndex(h => /PrvsClsgPric|PREVCLOSE/i.test(h)),
      volume: header.findIndex(h => /TtlTradgVol|TOTTRDQTY|VOLUME/i.test(h)),
      turnover: header.findIndex(h => /TtlTrfVal|TOTTRDVAL|TURNOVER/i.test(h)),
    };

    const records: UDiFFRecord[] = [];

    for (let i = 1; i < lines.length; i++) {
      const parts = lines[i].split(',').map(p => p.trim().replace(/^"|"$/g, ''));
      if (parts.length < 5) continue;

      const series = colIndex.series >= 0 ? parts[colIndex.series] : 'EQ';
      // Only process primary equity series (EQ / BE)
      if (series !== 'EQ' && series !== 'BE' && series !== 'SM') continue;

      const symbol = colIndex.symbol >= 0 ? parts[colIndex.symbol] : '';
      if (!symbol) continue;

      const open = parseFloat(parts[colIndex.open]) || 0;
      const high = parseFloat(parts[colIndex.high]) || 0;
      const low = parseFloat(parts[colIndex.low]) || 0;
      const close = parseFloat(parts[colIndex.close]) || 0;
      const last = colIndex.last >= 0 ? parseFloat(parts[colIndex.last]) || close : close;
      const prevClose = colIndex.prevClose >= 0 ? parseFloat(parts[colIndex.prevClose]) || close : close;
      const volume = colIndex.volume >= 0 ? parseInt(parts[colIndex.volume], 10) || 0 : 0;
      const turnover = colIndex.turnover >= 0 ? parseFloat(parts[colIndex.turnover]) || 0 : 0;
      const isin = colIndex.isin >= 0 ? parts[colIndex.isin] : '';
      const tradeDate = colIndex.tradeDate >= 0 ? parts[colIndex.tradeDate] : new Date().toISOString().slice(0, 10);

      records.push({
        tradeDate,
        symbol,
        series,
        isin,
        open,
        high,
        low,
        close,
        last,
        previousClose: prevClose,
        totalVolume: volume,
        totalTurnover: turnover,
      });
    }

    return { records, checksum };
  }

  /**
   * Convert UDiFF record to validated FinTrace MarketBar
   */
  public static toMarketBar(record: UDiFFRecord, instrumentId: number): MarketBar | null {
    const rawBar: Partial<MarketBar> = {
      instrumentId,
      symbol: record.symbol,
      exchange: 'NSE',
      provider: 'NSE_UDIFF',
      timeframe: '1d',
      barTimestamp: new Date(record.tradeDate).toISOString(),
      openPrice: record.open,
      highPrice: record.high,
      lowPrice: record.low,
      closePrice: record.close,
      volume: record.totalVolume,
      turnover: record.totalTurnover,
      isAdjusted: false,
      sourceTimestamp: new Date().toISOString(),
      ingestedAt: new Date().toISOString(),
    };

    const validation = CandleValidator.validate(rawBar);
    return validation.isValid ? (rawBar as MarketBar) : null;
  }
}

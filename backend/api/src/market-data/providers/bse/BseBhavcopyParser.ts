import crypto from 'crypto';
import fs from 'fs';
import { MarketBar } from '../../contracts/MarketDataTypes.js';
import { CandleValidator } from '../../validation/CandleValidator.js';

export interface BseBhavcopyRecord {
  scripCode: string;
  scripName: string;
  scripGroup: string;
  isin: string;
  open: number;
  high: number;
  low: number;
  close: number;
  last: number;
  previousClose: number;
  sharesTraded: number;
  netTurnover: number;
  tradeDate: string;
}

export class BseBhavcopyParser {
  /**
   * Parse CSV lines of BSE Equity Bhavcopy
   */
  public static parseCsv(csvContent: string, defaultDateStr?: string): { records: BseBhavcopyRecord[]; checksum: string } {
    const checksum = crypto.createHash('sha256').update(csvContent).digest('hex');
    const lines = csvContent.split(/\r?\n/).filter(line => line.trim().length > 0);
    if (lines.length <= 1) return { records: [], checksum };

    const header = lines[0].split(',').map(h => h.trim().replace(/^"|"$/g, ''));
    
    const colIndex = {
      scripCode: header.findIndex(h => /SC_CODE|SCRIP_CODE/i.test(h)),
      scripName: header.findIndex(h => /SC_NAME|SCRIP_NAME/i.test(h)),
      scripGroup: header.findIndex(h => /SC_GROUP/i.test(h)),
      open: header.findIndex(h => /^OPEN$/i.test(h)),
      high: header.findIndex(h => /^HIGH$/i.test(h)),
      low: header.findIndex(h => /^LOW$/i.test(h)),
      close: header.findIndex(h => /^CLOSE$/i.test(h)),
      last: header.findIndex(h => /^LAST$/i.test(h)),
      prevClose: header.findIndex(h => /PREVCLOSE|PREV_CLOSE/i.test(h)),
      shares: header.findIndex(h => /NO_OF_SHRS|VOLUME|NO_OF_SHARES/i.test(h)),
      turnover: header.findIndex(h => /NET_TURNOV|TURNOVER/i.test(h)),
      isin: header.findIndex(h => /ISIN_CODE|ISIN/i.test(h)),
      tradeDate: header.findIndex(h => /TRADING_DATE|DATE/i.test(h)),
    };

    const records: BseBhavcopyRecord[] = [];
    const dateStr = defaultDateStr || new Date().toISOString().slice(0, 10);

    for (let i = 1; i < lines.length; i++) {
      const parts = lines[i].split(',').map(p => p.trim().replace(/^"|"$/g, ''));
      if (parts.length < 6) continue;

      const scripCode = colIndex.scripCode >= 0 ? parts[colIndex.scripCode] : parts[0];
      const scripName = colIndex.scripName >= 0 ? parts[colIndex.scripName] : '';
      const scripGroup = colIndex.scripGroup >= 0 ? parts[colIndex.scripGroup] : 'A';
      const isin = colIndex.isin >= 0 ? parts[colIndex.isin] : '';

      const open = parseFloat(parts[colIndex.open]) || 0;
      const high = parseFloat(parts[colIndex.high]) || 0;
      const low = parseFloat(parts[colIndex.low]) || 0;
      const close = parseFloat(parts[colIndex.close]) || 0;
      const last = colIndex.last >= 0 ? parseFloat(parts[colIndex.last]) || close : close;
      const prevClose = colIndex.prevClose >= 0 ? parseFloat(parts[colIndex.prevClose]) || close : close;
      const shares = colIndex.shares >= 0 ? parseInt(parts[colIndex.shares], 10) || 0 : 0;
      const turnover = colIndex.turnover >= 0 ? parseFloat(parts[colIndex.turnover]) || 0 : 0;
      const recordDate = colIndex.tradeDate >= 0 ? parts[colIndex.tradeDate] : dateStr;

      records.push({
        scripCode,
        scripName,
        scripGroup,
        isin,
        open,
        high,
        low,
        close,
        last,
        previousClose: prevClose,
        sharesTraded: shares,
        netTurnover: turnover,
        tradeDate: recordDate,
      });
    }

    return { records, checksum };
  }

  public static toMarketBar(record: BseBhavcopyRecord, instrumentId: number): MarketBar | null {
    const rawBar: Partial<MarketBar> = {
      instrumentId,
      symbol: record.scripCode,
      exchange: 'BSE',
      provider: 'BSE_BHAVCOPY',
      timeframe: '1d',
      barTimestamp: new Date(record.tradeDate).toISOString(),
      openPrice: record.open,
      highPrice: record.high,
      lowPrice: record.low,
      closePrice: record.close,
      volume: record.sharesTraded,
      turnover: record.netTurnover,
      isAdjusted: false,
      sourceTimestamp: new Date().toISOString(),
      ingestedAt: new Date().toISOString(),
    };

    const validation = CandleValidator.validate(rawBar);
    return validation.isValid ? (rawBar as MarketBar) : null;
  }
}

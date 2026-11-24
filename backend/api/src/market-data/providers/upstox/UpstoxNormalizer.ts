import {
  MarketInstrument,
  MarketQuote,
  MarketBar,
  Timeframe,
  Exchange,
  MarketSegment,
  InstrumentType,
} from '../../contracts/MarketDataTypes.js';
import { DecodedInstrumentFeed } from './UpstoxProtobufDecoder.js';

export class UpstoxNormalizer {
  /**
   * Convert Upstox instrument JSON record to FinTrace MarketInstrument
   */
  public static normalizeInstrument(raw: any, companyId?: number | null): MarketInstrument {
    const exchangeStr = (raw.exchange || '').toUpperCase();
    const exchange: Exchange = exchangeStr === 'BSE' ? 'BSE' : exchangeStr === 'MCX' ? 'MCX' : 'NSE';

    const segStr = (raw.segment || '').toUpperCase();
    let segment: MarketSegment = 'EQ';
    if (segStr.includes('INDEX') || raw.instrument_type === 'INDEX') {
      segment = 'INDEX';
    } else if (segStr.includes('FO') || segStr.includes('FUT') || segStr.includes('OPT')) {
      segment = 'FO';
    }

    let instType: InstrumentType = 'EQUITY';
    if (segment === 'INDEX' || raw.instrument_type === 'INDEX') {
      instType = 'INDEX';
    } else if (raw.instrument_type === 'ETF') {
      instType = 'ETF';
    }

    const symbol = raw.tradingsymbol || raw.symbol || '';
    const tradingSymbol = raw.tradingsymbol || symbol;
    const instrumentName = raw.name || tradingSymbol;

    return {
      id: 0, // Assigned by repository on insert/upsert
      companyId: companyId || null,
      exchange,
      segment,
      symbol,
      tradingSymbol,
      instrumentName,
      instrumentType: instType,
      isin: raw.isin || null,
      lotSize: raw.lot_size ? parseInt(raw.lot_size, 10) : 1,
      tickSize: raw.tick_size ? parseFloat(raw.tick_size) : 0.05,
      providerStatus: 'ACTIVE',
      active: true,
      validFrom: raw.expiry ? null : null,
      validTo: raw.expiry ? new Date(raw.expiry).toISOString().slice(0, 10) : null,
    };
  }

  /**
   * Convert raw Upstox candle array [timestamp, open, high, low, close, volume, oi] to MarketBar
   */
  public static normalizeCandle(
    raw: [string, number, number, number, number, number, number?],
    instrumentId: number,
    timeframe: Timeframe,
    symbol?: string,
    exchange?: Exchange
  ): MarketBar {
    const [barTimestamp, openPrice, highPrice, lowPrice, closePrice, volume] = raw;

    return {
      instrumentId,
      symbol,
      exchange,
      provider: 'UPSTOX',
      timeframe,
      barTimestamp: new Date(barTimestamp).toISOString(),
      openPrice: Number(openPrice),
      highPrice: Number(highPrice),
      lowPrice: Number(lowPrice),
      closePrice: Number(closePrice),
      volume: volume ? Number(volume) : 0,
      turnover: null,
      isAdjusted: false,
      sourceTimestamp: new Date().toISOString(),
      ingestedAt: new Date().toISOString(),
    };
  }

  /**
   * Convert decoded Protobuf instrument feed to normalized MarketQuote
   */
  public static normalizeProtobufFeed(
    instrumentKey: string,
    feed: DecodedInstrumentFeed,
    meta: {
      instrumentId: number;
      symbol: string;
      tradingSymbol: string;
      exchange: Exchange;
    }
  ): MarketQuote {
    let ltp = 0;
    let cp = 0;
    let open = 0;
    let high = 0;
    let low = 0;
    let volume = 0;
    let sourceTs = new Date().toISOString();
    let bidPrice = 0;
    let bidQuantity = 0;
    let askPrice = 0;
    let askQuantity = 0;

    if (feed.ltpc) {
      ltp = feed.ltpc.ltp || 0;
      cp = feed.ltpc.cp || ltp;
      if (feed.ltpc.ltt) {
        sourceTs = new Date(Number(feed.ltpc.ltt)).toISOString();
      }
    }

    if (feed.fullFeed?.marketFF) {
      const mff = feed.fullFeed.marketFF;
      if (mff.ltpc) {
        ltp = mff.ltpc.ltp || ltp;
        cp = mff.ltpc.cp || cp;
      }
      if (mff.marketOHLC?.ohlc && mff.marketOHLC.ohlc.length > 0) {
        const latestOhlc = mff.marketOHLC.ohlc[mff.marketOHLC.ohlc.length - 1];
        open = latestOhlc.open || open;
        high = latestOhlc.high || high;
        low = latestOhlc.low || low;
        volume = latestOhlc.volume || volume;
      }
      if (mff.marketLevel?.bidAskQuote && mff.marketLevel.bidAskQuote.length > 0) {
        const topQuote = mff.marketLevel.bidAskQuote[0];
        bidPrice = topQuote.bp || 0;
        bidQuantity = topQuote.bq || 0;
        askPrice = topQuote.ap || 0;
        askQuantity = topQuote.aq || 0;
      }
    } else if (feed.fullFeed?.indexFF) {
      const iff = feed.fullFeed.indexFF;
      if (iff.ltpc) {
        ltp = iff.ltpc.ltp || ltp;
        cp = iff.ltpc.cp || cp;
      }
      if (iff.marketOHLC?.ohlc && iff.marketOHLC.ohlc.length > 0) {
        const latestOhlc = iff.marketOHLC.ohlc[iff.marketOHLC.ohlc.length - 1];
        open = latestOhlc.open || open;
        high = latestOhlc.high || high;
        low = latestOhlc.low || low;
      }
    }

    // Default open/high/low if missing
    if (!open) open = cp || ltp;
    if (!high) high = Math.max(ltp, cp, open);
    if (!low) low = Math.min(ltp, cp, open);

    const change = Number((ltp - cp).toFixed(2));
    const changePercent = cp > 0 ? Number(((change / cp) * 100).toFixed(2)) : 0;

    return {
      instrumentId: meta.instrumentId,
      symbol: meta.symbol,
      tradingSymbol: meta.tradingSymbol,
      exchange: meta.exchange,
      provider: 'UPSTOX',
      status: 'LIVE',
      ltp,
      open,
      high,
      low,
      previousClose: cp,
      change,
      changePercent,
      volume,
      bidPrice: bidPrice || undefined,
      bidQuantity: bidQuantity || undefined,
      askPrice: askPrice || undefined,
      askQuantity: askQuantity || undefined,
      quoteTimestamp: new Date().toISOString(),
      sourceTimestamp: sourceTs,
      receivedAt: new Date().toISOString(),
      staleAfterSeconds: 30,
    };
  }
}

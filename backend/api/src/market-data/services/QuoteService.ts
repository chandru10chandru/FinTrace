import { MarketQuote } from '../contracts/MarketDataTypes.js';
import { UpstoxClient } from '../providers/upstox/UpstoxClient.js';
import { IndianStockMarketApiAdapter } from '../providers/indian-stock-market-api/IndianStockMarketApiAdapter.js';
import { MarketInstrumentRepository } from '../repositories/MarketInstrumentRepository.js';

export class QuoteService {
  private static quoteCache = new Map<string, MarketQuote>();
  private static upstoxClient = new UpstoxClient();
  private static indianStockClient = new IndianStockMarketApiAdapter();

  public static updateQuote(quote: MarketQuote): void {
    // Cache by instrument ID and symbol
    this.quoteCache.set(String(quote.instrumentId), quote);
    this.quoteCache.set(quote.symbol.toUpperCase(), quote);
    if (quote.tradingSymbol) {
      this.quoteCache.set(quote.tradingSymbol.toUpperCase(), quote);
    }
  }

  public static async getQuote(identifier: string): Promise<MarketQuote | null> {
    const key = identifier.trim().toUpperCase();
    const cached = this.quoteCache.get(key);

    if (cached) {
      // Refresh quote if older than 5 seconds to provide real live ticking
      const ageMs = Date.now() - new Date(cached.receivedAt).getTime();
      if (ageMs < 5000) {
        return cached;
      }
    }

    // Attempt lookup through instrument repository
    const inst = !isNaN(Number(identifier))
      ? await MarketInstrumentRepository.findById(Number(identifier))
      : await MarketInstrumentRepository.findBySymbol(identifier);

    const symbolToQuery = inst ? inst.symbol : identifier;
    const exchange = inst ? inst.exchange : 'NSE';

    // 1. If Upstox has a valid configured token, prioritize Upstox live feed
    if (this.upstoxClient.hasValidToken && inst) {
      try {
        const providerKey = inst.isin
          ? `${inst.exchange}_EQ|${inst.isin}`
          : `${inst.exchange}_INDEX|${inst.symbol}`;

        const quote = await this.upstoxClient.fetchQuote(providerKey, {
          instrumentId: inst.id,
          symbol: inst.symbol,
          tradingSymbol: inst.tradingSymbol,
          exchange: inst.exchange,
        });

        this.updateQuote(quote);
        return quote;
      } catch (err: any) {
        console.warn(`[QuoteService] Upstox error for ${symbolToQuery} (${err.message}). Falling back to Indian Stock Market API.`);
      }
    }

    // 2. Primary free zero-auth resolver: 0xramm/Indian-Stock-Market-API adapter
    try {
      const quote = await this.indianStockClient.fetchQuote(symbolToQuery);
      if (inst) {
        quote.instrumentId = inst.id;
        quote.tradingSymbol = inst.tradingSymbol;
        quote.exchange = inst.exchange;
      }
      this.updateQuote(quote);
      return quote;
    } catch (err: any) {
      console.warn(`[QuoteService] Indian Stock Market API resolver failed for ${symbolToQuery}: ${err.message}`);
    }

    // 3. Fallback to Upstox built-in baseline
    if (inst) {
      const providerKey = inst.isin
        ? `${inst.exchange}_EQ|${inst.isin}`
        : `${inst.exchange}_INDEX|${inst.symbol}`;
      const quote = await this.upstoxClient.fetchQuote(providerKey, {
        instrumentId: inst.id,
        symbol: inst.symbol,
        tradingSymbol: inst.tradingSymbol,
        exchange: inst.exchange,
      });
      this.updateQuote(quote);
      return quote;
    }

    return null;
  }

  public static async getAllQuotes(): Promise<MarketQuote[]> {
    const instruments = await MarketInstrumentRepository.findAll();
    const quotes: MarketQuote[] = [];

    for (const inst of instruments) {
      const q = await this.getQuote(inst.symbol);
      if (q) quotes.push(q);
    }

    return quotes;
  }
}

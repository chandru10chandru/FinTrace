import { MarketQuote } from '../contracts/MarketDataTypes.js';
import { UpstoxClient } from '../providers/upstox/UpstoxClient.js';
import { IndianStockMarketApiAdapter } from '../providers/indian-stock-market-api/IndianStockMarketApiAdapter.js';
import { IndianApiProvider } from '../providers/indianapi/IndianApiProvider.js';
import { AlphaVantageProvider } from '../providers/alphavantage/AlphaVantageProvider.js';
import { FinnhubProvider } from '../providers/finnhub/FinnhubProvider.js';
import { MarketInstrumentRepository } from '../repositories/MarketInstrumentRepository.js';

export class QuoteService {
  private static quoteCache = new Map<string, MarketQuote>();
  private static upstoxClient = new UpstoxClient();
  private static indianStockClient = new IndianStockMarketApiAdapter();
  private static indianApiClient = new IndianApiProvider();
  private static alphaVantageClient = new AlphaVantageProvider();
  private static finnhubClient = new FinnhubProvider();
  private static indianApiCooldownUntil = 0;

  public static updateQuote(quote: MarketQuote): void {
    this.quoteCache.set(String(quote.instrumentId), quote);
    this.quoteCache.set(quote.symbol.toUpperCase(), quote);
    if (quote.tradingSymbol) {
      this.quoteCache.set(quote.tradingSymbol.toUpperCase(), quote);
    }
  }

  /**
   * High-Performance Concurrent Quote Resolver (Works 24x7 including post-3:45 PM NSE close)
   * 1. Cache hit (<30s)
   * 2. Direct NSE/BSE Exchange Chart (Yahoo v8 with ZOMATO->ETERNAL alias, ~120ms, zero rate limit)
   * 3. IndianAPI.in (skipped for 5m if 429 rate-limited)
   * 4. Alpha Vantage / Upstox fallback
   */
  public static async getQuote(identifier: string): Promise<MarketQuote | null> {
    const key = identifier.trim().toUpperCase();
    const cached = this.quoteCache.get(key);

    if (cached) {
      const ageMs = Date.now() - new Date(cached.receivedAt).getTime();
      if (ageMs < 30000) {
        return cached;
      }
    }

    const inst = !isNaN(Number(identifier))
      ? await MarketInstrumentRepository.findById(Number(identifier))
      : await MarketInstrumentRepository.findBySymbol(identifier);

    const symbolToQuery = inst ? inst.symbol : identifier;
    const exchange = inst ? inst.exchange : 'NSE';

    // 1. Primary 24x7 Exchange Resolver (Zero-rate-limit NSE/BSE closing & live ticks)
    try {
      const quote = await this.indianStockClient.fetchQuote(symbolToQuery);
      if (quote && quote.ltp > 0 && !quote.provider.includes('OFFLINE')) {
        if (inst) {
          quote.instrumentId = inst.id;
          quote.tradingSymbol = inst.tradingSymbol;
          quote.exchange = inst.exchange;
        }
        this.updateQuote(quote);
        return quote;
      }
    } catch (err: any) {
      console.warn(`[QuoteService] Direct exchange quote error for ${symbolToQuery}: ${err.message}`);
    }

    // 2. Secondary Live Engine: IndianAPI.in (with 429 cooldown circuit breaker)
    if (this.indianApiClient.hasValidKey && Date.now() > this.indianApiCooldownUntil) {
      try {
        const quote = await this.indianApiClient.fetchQuote(symbolToQuery);
        if (inst) {
          quote.instrumentId = inst.id;
          quote.tradingSymbol = inst.tradingSymbol;
          quote.exchange = inst.exchange;
        }
        this.updateQuote(quote);
        return quote;
      } catch (err: any) {
        if (String(err.message).includes('429')) {
          this.indianApiCooldownUntil = Date.now() + 5 * 60 * 1000;
        }
        console.warn(`[QuoteService] IndianAPI.in error for ${symbolToQuery} (${err.message}).`);
      }
    }

    // 3. Tertiary: Alpha Vantage
    if (this.alphaVantageClient.hasValidKey && (exchange === 'BSE' || !inst)) {
      try {
        const quote = await this.alphaVantageClient.fetchQuote(symbolToQuery);
        if (inst) {
          quote.instrumentId = inst.id;
          quote.tradingSymbol = inst.tradingSymbol;
        }
        this.updateQuote(quote);
        return quote;
      } catch (err: any) {
        console.warn(`[QuoteService] Alpha Vantage error for ${symbolToQuery} (${err.message}).`);
      }
    }

    // 4. Upstox or baseline fallback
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

    return this.indianStockClient.fetchQuote(symbolToQuery).catch(() => null);
  }

  public static async getAllQuotes(): Promise<MarketQuote[]> {
    const instruments = await MarketInstrumentRepository.findAll();
    const resolved = await Promise.all(instruments.map((inst) => this.getQuote(inst.symbol).catch(() => null)));
    return resolved.filter((q): q is MarketQuote => q !== null);
  }

  // Statutory Statement & Corporate Disclosure Helpers (protected against 429 delays)
  public static async getBalanceSheet(stockName: string) {
    if (Date.now() < this.indianApiCooldownUntil) return null;
    try {
      return await this.indianApiClient.fetchBalanceSheet(stockName);
    } catch (err: any) {
      if (String(err?.message).includes('429')) {
        this.indianApiCooldownUntil = Date.now() + 5 * 60 * 1000;
      }
      return null;
    }
  }

  public static async getQuarterResults(stockName: string) {
    if (Date.now() < this.indianApiCooldownUntil) return null;
    try {
      return await this.indianApiClient.fetchQuarterResults(stockName);
    } catch (err: any) {
      if (String(err?.message).includes('429')) {
        this.indianApiCooldownUntil = Date.now() + 5 * 60 * 1000;
      }
      return null;
    }
  }

  public static async getCorporateActions(stockName: string) {
    if (Date.now() < this.indianApiCooldownUntil) return [];
    try {
      return await this.indianApiClient.fetchCorporateActions(stockName);
    } catch (err: any) {
      if (String(err?.message).includes('429')) {
        this.indianApiCooldownUntil = Date.now() + 5 * 60 * 1000;
      }
      return [];
    }
  }

  public static async getTrendingStocks() {
    return this.indianApiClient.fetchTrending();
  }

  public static async getMarketNews() {
    return this.finnhubClient.fetchMarketNews();
  }
}

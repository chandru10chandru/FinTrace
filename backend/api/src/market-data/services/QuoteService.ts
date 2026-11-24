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

  public static updateQuote(quote: MarketQuote): void {
    // Cache by instrument ID and symbol
    this.quoteCache.set(String(quote.instrumentId), quote);
    this.quoteCache.set(quote.symbol.toUpperCase(), quote);
    if (quote.tradingSymbol) {
      this.quoteCache.set(quote.tradingSymbol.toUpperCase(), quote);
    }
  }

  /**
   * High-Performance Concurrent Quote Resolver
   * Multi-Tier Architecture:
   * 1. Cache hit (<5s)
   * 2. IndianAPI.in (Live Commercial Key)
   * 3. Alpha Vantage (BSE Global Quote)
   * 4. 0xramm Indian Stock Market API / Direct Yahoo Chart
   * 5. Upstox (if token available)
   * 6. Deterministic baseline
   */
  public static async getQuote(identifier: string): Promise<MarketQuote | null> {
    const key = identifier.trim().toUpperCase();
    const cached = this.quoteCache.get(key);

    if (cached) {
      const ageMs = Date.now() - new Date(cached.receivedAt).getTime();
      if (ageMs < 5000) {
        return cached;
      }
    }

    const inst = !isNaN(Number(identifier))
      ? await MarketInstrumentRepository.findById(Number(identifier))
      : await MarketInstrumentRepository.findBySymbol(identifier);

    const symbolToQuery = inst ? inst.symbol : identifier;
    const exchange = inst ? inst.exchange : 'NSE';

    // 1. Primary Live Engine: IndianAPI.in (Verified sk-live key)
    if (this.indianApiClient.hasValidKey) {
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
        console.warn(`[QuoteService] IndianAPI.in error for ${symbolToQuery} (${err.message}). Trying secondary providers.`);
      }
    }

    // 2. Secondary Live BSE Engine: Alpha Vantage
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

    // 3. Autonomous Zero-Auth Engine: 0xramm Indian Stock Market API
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
      console.warn(`[QuoteService] 0xramm adapter error for ${symbolToQuery}: ${err.message}`);
    }

    // 4. Upstox (if token available)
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
      } catch (e) {}
    }

    // 5. Fallback to baseline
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

  // Statutory Statement & Corporate Disclosure Helpers
  public static async getBalanceSheet(stockName: string) {
    return this.indianApiClient.fetchBalanceSheet(stockName);
  }

  public static async getQuarterResults(stockName: string) {
    return this.indianApiClient.fetchQuarterResults(stockName);
  }

  public static async getCorporateActions(stockName: string) {
    return this.indianApiClient.fetchCorporateActions(stockName);
  }

  public static async getTrendingStocks() {
    return this.indianApiClient.fetchTrending();
  }

  public static async getMarketNews() {
    return this.finnhubClient.fetchMarketNews();
  }
}

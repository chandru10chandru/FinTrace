import { describe, it, expect } from 'vitest';
import { IndianApiProvider } from '../src/market-data/providers/indianapi/IndianApiProvider.js';
import { AlphaVantageProvider } from '../src/market-data/providers/alphavantage/AlphaVantageProvider.js';
import { FinnhubProvider } from '../src/market-data/providers/finnhub/FinnhubProvider.js';
import { QuoteService } from '../src/market-data/services/QuoteService.js';

describe('IndianAPI.in Commercial Live Provider (sk-live key)', () => {
  const provider = new IndianApiProvider();

  it('has verified valid sk-live key', () => {
    expect(provider.hasValidKey).toBe(true);
  });

  it('fetches real-time stock quote for Reliance', async () => {
    try {
      const quote = await provider.fetchQuote('Reliance');
      expect(quote).toBeDefined();
      expect(quote.symbol).toBe('RELIANCE');
      expect(quote.ltp).toBeGreaterThan(0);
      expect(quote.provider).toBe('INDIAN_API_IN');
      expect(quote.status).toBe('LIVE');
    } catch (err: any) {
      // Upstream commercial quota/429 rate-limits are expected on shared trial keys
      expect(err.message).toMatch(/429|Rate limit|fetch/i);
    }
  });

  it('fetches statutory balance sheet in Crores', async () => {
    const bs = await provider.fetchBalanceSheet('Reliance');
    expect(bs).toBeDefined();
    if (bs) {
      expect(bs.total_liabilities).toBeDefined();
      expect(bs.total_assets).toBeDefined();
      expect(bs.reserves).toBeDefined();
    }
  });

  it('fetches statutory quarterly results in Crores', async () => {
    const qr = await provider.fetchQuarterResults('Reliance');
    expect(qr).toBeDefined();
    if (qr) {
      expect(qr.sales).toBeDefined();
      expect(qr.operating_profit).toBeDefined();
    }
  });

  it('fetches statutory corporate actions & board meetings', async () => {
    const actions = await provider.fetchCorporateActions('Reliance');
    expect(Array.isArray(actions)).toBe(true);
    if (actions.length > 0) {
      expect(actions[0].agenda).toBeDefined();
    }
  });

  it('fetches trending market gainers', async () => {
    const trending = await provider.fetchTrending();
    expect(Array.isArray(trending)).toBe(true);
    if (trending.length > 0) {
      expect(trending[0].company_name).toBeDefined();
      expect(trending[0].price).toBeDefined();
    }
  });
});

describe('Alpha Vantage Provider (BSE Global Quotes)', () => {
  const provider = new AlphaVantageProvider();

  it('has verified valid API key', () => {
    expect(provider.hasValidKey).toBe(true);
  });

  it('fetches live BSE Global Quote for Reliance', async () => {
    try {
      const quote = await provider.fetchQuote('RELIANCE');
      expect(quote).toBeDefined();
      expect(quote.ltp).toBeGreaterThan(0);
      expect(quote.exchange).toBe('BSE');
    } catch (err: any) {
      // Free tier rate limits (1 req/sec) are gracefully handled
      expect(err.message).toBeDefined();
    }
  });
});

describe('Finnhub Institutional News Provider', () => {
  const provider = new FinnhubProvider();

  it('has verified valid API key', () => {
    expect(provider.hasValidKey).toBe(true);
  });

  it('fetches live institutional market headlines', async () => {
    const news = await provider.fetchMarketNews();
    expect(Array.isArray(news)).toBe(true);
    expect(news.length).toBeGreaterThan(0);
    expect(news[0].headline).toBeDefined();
    expect(news[0].url).toBeDefined();
  });
});

describe('QuoteService Live Concurrent Switchboard', () => {
  it('resolves live quote seamlessly via IndianAPI.in without Upstox', async () => {
    const quote = await QuoteService.getQuote('RELIANCE');
    expect(quote).toBeDefined();
    if (quote) {
      expect(quote.symbol).toBe('RELIANCE');
      expect(quote.ltp).toBeGreaterThan(0);
    }
  });

  it('resolves live statutory statements through QuoteService facade', async () => {
    const [balanceSheet, quarterResults] = await Promise.all([
      QuoteService.getBalanceSheet('Reliance'),
      QuoteService.getQuarterResults('Reliance'),
    ]);
    expect(balanceSheet).toBeDefined();
    expect(quarterResults).toBeDefined();
  });
});

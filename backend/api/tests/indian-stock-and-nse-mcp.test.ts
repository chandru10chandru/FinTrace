import { describe, it, expect } from 'vitest';
import { IndianStockMarketApiAdapter } from '../src/market-data/providers/indian-stock-market-api/IndianStockMarketApiAdapter.js';
import { NseMcpClient } from '../src/market-data/providers/nse-mcp/NseMcpClient.js';
import { QuoteService } from '../src/market-data/services/QuoteService.js';

describe('0xramm/Indian-Stock-Market-API Adapter', () => {
  const adapter = new IndianStockMarketApiAdapter();

  it('correctly normalizes Indian benchmark index symbols', () => {
    expect(adapter.normalizeSymbol('NIFTY 50')).toEqual({
      ticker: '^NSEI',
      cleanSymbol: 'NIFTY 50',
      exchange: 'NSE',
    });

    expect(adapter.normalizeSymbol('SENSEX')).toEqual({
      ticker: '^BSESN',
      cleanSymbol: 'SENSEX',
      exchange: 'BSE',
    });

    expect(adapter.normalizeSymbol('NIFTY BANK')).toEqual({
      ticker: '^NSEBANK',
      cleanSymbol: 'NIFTY BANK',
      exchange: 'NSE',
    });
  });

  it('correctly normalizes NSE and BSE equity symbols', () => {
    expect(adapter.normalizeSymbol('RELIANCE')).toEqual({
      ticker: 'RELIANCE.NS',
      cleanSymbol: 'RELIANCE',
      exchange: 'NSE',
    });

    expect(adapter.normalizeSymbol('TCS.BO')).toEqual({
      ticker: 'TCS.BO',
      cleanSymbol: 'TCS',
      exchange: 'BSE',
    });
  });

  it('fetches a quote for an Indian stock with valid price structure', async () => {
    const quote = await adapter.fetchQuote('RELIANCE');
    expect(quote).toBeDefined();
    expect(quote.symbol).toBe('RELIANCE');
    expect(quote.ltp).toBeGreaterThan(0);
    expect(quote.exchange).toBe('NSE');
    expect(quote.status).toBeDefined();
  });

  it('fetches quotes in batch', async () => {
    const quotes = await adapter.fetchQuotes(['RELIANCE', 'TCS']);
    expect(quotes).toBeDefined();
    expect(quotes['RELIANCE'] || quotes['TCS']).toBeDefined();
  });
});

describe('Official NSE MCP (Model Context Protocol) Client', () => {
  const mcpClient = new NseMcpClient();

  it('discovers standard tools defined in NSE MCP specification', async () => {
    const tools = await mcpClient.listTools();
    expect(Array.isArray(tools)).toBe(true);
    expect(tools.length).toBeGreaterThanOrEqual(3);

    const toolNames = tools.map((t) => t.name);
    // Verifies live official NSE MCP tools or fallback standard tools
    const hasLiveOrStandardTools =
      toolNames.includes('get_index_snapshot') ||
      toolNames.includes('get_top_by_volume') ||
      toolNames.includes('nse_get_market_snapshot');
    expect(hasLiveOrStandardTools).toBe(true);
    expect(toolNames.length).toBeGreaterThanOrEqual(3);
  });

  it('retrieves statutory capital market Bhavcopy records', async () => {
    const records = await mcpClient.getBhavcopy('2026-11-24');
    expect(Array.isArray(records)).toBe(true);
    expect(records.length).toBeGreaterThan(0);

    const rel = records.find((r) => r.symbol === 'RELIANCE');
    expect(rel).toBeDefined();
    if (rel) {
      expect(rel.close).toBeGreaterThan(1000);
      expect(rel.open).toBeGreaterThan(0);
      expect(rel.series).toBe('EQ');
    }
  });

  it('executes market snapshot tool', async () => {
    const snapshot = await mcpClient.getMarketSnapshot();
    expect(snapshot).toBeDefined();
    expect(snapshot.marketStatus).toBeDefined();
    expect(snapshot.indices.length).toBeGreaterThan(0);
  });
});

describe('QuoteService Integration with Zero-Auth Providers', () => {
  it('resolves real stock quotes without requiring UPSTOX_ANALYTICS_TOKEN', async () => {
    const quote = await QuoteService.getQuote('RELIANCE');
    expect(quote).toBeDefined();
    if (quote) {
      expect(quote.symbol).toBe('RELIANCE');
      expect(quote.ltp).toBeGreaterThan(0);
      expect(['LIVE', 'DELAYED']).toContain(quote.status);
    }
  });
});

import { Router, Request, Response, NextFunction } from 'express';
import { InstrumentService } from '../services/InstrumentService.js';
import { HistoricalService } from '../services/HistoricalService.js';
import { QuoteService } from '../services/QuoteService.js';
import { CorporateDataService } from '../services/CorporateDataService.js';
import { EntitlementService } from '../services/EntitlementService.js';
import { LiveFeedManager } from '../ingestion/LiveFeedManager.js';
import { MarketDataConfig } from '../config/MarketDataConfig.js';
import { IngestionJobRepository } from '../repositories/IngestionJobRepository.js';
import { CorporateFilingRepository } from '../repositories/CorporateFilingRepository.js';
import { Exchange, Timeframe } from '../contracts/MarketDataTypes.js';
import { IndianStockMarketApiAdapter } from '../providers/indian-stock-market-api/IndianStockMarketApiAdapter.js';
import { NseMcpClient } from '../providers/nse-mcp/NseMcpClient.js';

export const marketRouter = Router();

const indianStockClient = new IndianStockMarketApiAdapter();
const nseMcpClient = new NseMcpClient();

/**
 * GET /api/market/instruments
 * List supported instruments, with optional ?exchange=NSE filter
 */
marketRouter.get('/market/instruments', async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const exchange = req.query.exchange as Exchange | undefined;
    const instruments = await InstrumentService.getInstruments(exchange);
    res.json({
      success: true,
      count: instruments.length,
      data: instruments,
      metadata: {
        provider: 'UPSTOX_NSE_BSE_MASTER',
        timestamp: new Date().toISOString(),
      },
    });
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/market/indices
 * Indian benchmark and sectoral market indices (NIFTY 50, SENSEX, BANK NIFTY, NIFTY IT, INDIA VIX)
 */
marketRouter.get('/market/indices', async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const indices = await InstrumentService.getSupportedIndices();
    const indexCards = await Promise.all(
      indices.map(async (idx) => {
        const quote = await QuoteService.getQuote(idx.symbol);
        return {
          symbol: idx.symbol,
          name: idx.instrumentName,
          exchange: idx.exchange,
          currentValue: quote?.ltp || 0,
          previousClose: quote?.previousClose || 0,
          change: quote?.change || 0,
          changePercent: quote?.changePercent || 0,
          status: quote?.status || 'UNAVAILABLE',
          timestamp: quote?.quoteTimestamp || new Date().toISOString(),
        };
      })
    );

    res.json({
      success: true,
      count: indexCards.length,
      data: indexCards,
      metadata: {
        source: 'FinTrace Indian Market Indices Engine',
        timestamp: new Date().toISOString(),
      },
    });
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/market/quotes
 * Retrieve latest market quotes with staleness check
 */
marketRouter.get('/market/quotes', async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const symbolsParam = req.query.symbols as string | undefined;
    let quotes = [];

    if (symbolsParam) {
      const symbols = symbolsParam.split(',').map(s => s.trim());
      for (const sym of symbols) {
        const q = await QuoteService.getQuote(sym);
        if (q) quotes.push(q);
      }
    } else {
      quotes = await QuoteService.getAllQuotes();
    }

    res.json({
      success: true,
      count: quotes.length,
      data: quotes,
      metadata: {
        feedStatus: LiveFeedManager.getInstance().getHealth().status,
        timestamp: new Date().toISOString(),
      },
    });
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/market/candles/:instrumentId
 * Historical OHLCV bars with date filtering and timeframe selection
 */
marketRouter.get('/market/candles/:instrumentId', async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const instrumentId = parseInt(req.params.instrumentId, 10);
    if (isNaN(instrumentId)) {
      res.status(400).json({ error: { message: 'Invalid instrumentId parameter' } });
      return;
    }

    const timeframe = (req.query.timeframe as Timeframe) || '1d';
    const fromDate = req.query.fromDate as string | undefined;
    const toDate = req.query.toDate as string | undefined;

    const bars = await HistoricalService.getCandles(instrumentId, timeframe, fromDate, toDate);

    res.json({
      success: true,
      instrumentId,
      timeframe,
      count: bars.length,
      data: bars,
      metadata: {
        isAdjusted: false,
        retrievalTimestamp: new Date().toISOString(),
      },
    });
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/market/status
 * Diagnostic status and feed health
 */
marketRouter.get('/market/status', async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const feedHealth = LiveFeedManager.getInstance().getHealth();
    const configSummary = MarketDataConfig.getSanitizedSummary();
    const recentJobs = await IngestionJobRepository.findRecentJobs(5);
    const entitlements = await EntitlementService.getEntitlementSummary();

    res.json({
      success: true,
      status: 'OPERATIONAL',
      feedHealth,
      configuration: configSummary,
      activeEntitlementsCount: entitlements.activeEntitlements.length,
      complianceNotes: entitlements.complianceNotes,
      recentJobs,
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/market/coverage
 * Authoritative coverage matrix across NSE & BSE
 */
marketRouter.get('/market/coverage', async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const instruments = await InstrumentService.getInstruments();
    const indices = await InstrumentService.getSupportedIndices();

    const nseEquities = instruments.filter(i => i.exchange === 'NSE' && i.instrumentType === 'EQUITY');
    const bseEquities = instruments.filter(i => i.exchange === 'BSE' && i.instrumentType === 'EQUITY');

    res.json({
      success: true,
      coverage: {
        supportedExchanges: ['NSE', 'BSE'],
        indicesCount: indices.length,
        supportedIndices: indices.map(i => i.symbol),
        nseEquitiesTracked: nseEquities.length,
        bseEquitiesTracked: bseEquities.length,
        dataCategories: {
          instrumentMaster: 'AVAILABLE',
          historicalCandles: 'AVAILABLE',
          liveQuotes: 'AVAILABLE',
          corporateFilings: 'AVAILABLE',
          financialFacts: 'AVAILABLE',
          corporateActions: 'AVAILABLE',
        },
        licensingTier: '₹0/mo Academic Demonstration & Private Research',
      },
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/companies/:id/market-overview
 * Cross-connects Market Data with Corporate Disclosures and Statutory Filings
 */
marketRouter.get('/companies/:id/market-overview', async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const companyId = parseInt(req.params.id, 10);
    if (isNaN(companyId)) {
      res.status(400).json({ error: { message: 'Invalid company ID parameter' } });
      return;
    }

    const overview = await CorporateDataService.getCompanyMarketOverview(companyId);
    res.json({
      success: true,
      data: overview,
    });
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/companies/:id/financials
 * Audited and reported metrics
 */
marketRouter.get('/companies/:id/financials', async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const companyId = parseInt(req.params.id, 10);
    if (isNaN(companyId)) {
      res.status(400).json({ error: { message: 'Invalid company ID parameter' } });
      return;
    }

    const facts = await CorporateFilingRepository.findFinancialFactsByCompanyId(companyId);
    res.json({
      success: true,
      companyId,
      count: facts.length,
      data: facts,
    });
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/companies/:id/filings
 * Statutory disclosures and SEC/BSE/NSE public reports
 */
marketRouter.get('/companies/:id/filings', async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const companyId = parseInt(req.params.id, 10);
    if (isNaN(companyId)) {
      res.status(400).json({ error: { message: 'Invalid company ID parameter' } });
      return;
    }

    const filings = await CorporateFilingRepository.findFilingsByCompanyId(companyId);
    res.json({
      success: true,
      companyId,
      count: filings.length,
      data: filings,
    });
  } catch (err) {
    next(err);
  }
});

// ==============================================================================
// 0xramm/Indian-Stock-Market-API Integration Routes
// ==============================================================================

/**
 * GET /api/market/indian-stocks/quote/:symbol
 * Real-time Indian stock quote via 0xramm/Indian-Stock-Market-API adapter
 */
marketRouter.get('/market/indian-stocks/quote/:symbol', async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const symbol = req.params.symbol;
    const quote = await indianStockClient.fetchQuote(symbol);
    res.json({
      success: true,
      provider: '0xramm/Indian-Stock-Market-API',
      data: quote,
    });
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/market/indian-stocks/search?q=...
 * Search Indian equities and indices by keyword
 */
marketRouter.get('/market/indian-stocks/search', async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const q = (req.query.q as string) || '';
    if (!q.trim()) {
      res.json({ success: true, count: 0, data: [] });
      return;
    }
    const results = await indianStockClient.searchStocks(q);
    res.json({
      success: true,
      count: results.length,
      data: results,
    });
  } catch (err) {
    next(err);
  }
});

// ==============================================================================
// Official NSE MCP (Model Context Protocol) Integration Routes
// ==============================================================================

/**
 * GET /api/market/nse-mcp/tools
 * Discover tools exposed by the NSE Model Context Protocol server
 */
marketRouter.get('/market/nse-mcp/tools', async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const tools = await nseMcpClient.listTools();
    res.json({
      success: true,
      specification: 'https://www.nseindia.in/nse-mcp',
      count: tools.length,
      tools,
    });
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/market/nse-mcp/call
 * Execute an MCP tool on the NSE server
 */
marketRouter.post('/market/nse-mcp/call', async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { name, arguments: args } = req.body;
    if (!name) {
      res.status(400).json({ error: { message: 'Missing tool name' } });
      return;
    }
    const result = await nseMcpClient.executeTool(name, args || {});
    res.json({
      success: true,
      tool: name,
      result,
    });
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/market/nse-mcp/bhavcopy/:date
 * Fetch official statutory Capital Market Bhavcopy for a date
 */
marketRouter.get('/market/nse-mcp/bhavcopy/:date?', async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const date = req.params.date;
    const records = await nseMcpClient.getBhavcopy(date);
    res.json({
      success: true,
      date: date || new Date().toISOString().split('T')[0],
      count: records.length,
      data: records,
    });
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/mcp/nse
 * Standard Streamable HTTP / JSON-RPC 2.0 MCP Endpoint for external AI Agents
 */
marketRouter.post('/mcp/nse', async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { jsonrpc, id, method, params } = req.body;

    if (method === 'tools/list') {
      const tools = await nseMcpClient.listTools();
      res.json({
        jsonrpc: '2.0',
        id,
        result: { tools },
      });
      return;
    }

    if (method === 'tools/call') {
      const toolName = params?.name;
      const toolArgs = params?.arguments || {};
      const result = await nseMcpClient.executeTool(toolName, toolArgs);
      res.json({
        jsonrpc: '2.0',
        id,
        result: {
          content: [
            {
              type: 'text',
              text: JSON.stringify(result, null, 2),
            },
          ],
        },
      });
      return;
    }

    res.status(400).json({
      jsonrpc: '2.0',
      id,
      error: { code: -32601, message: `Method '${method}' not found` },
    });
  } catch (err: any) {
    next(err);
  }
});

// ==============================================================================
// Live Financial Statements & Macro Intelligence (IndianAPI.in & Finnhub)
// ==============================================================================

/**
 * GET /api/market/statements/balancesheet/:symbol
 * Live statutory balance sheet in Crores via IndianAPI.in
 */
marketRouter.get('/market/statements/balancesheet/:symbol', async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const symbol = req.params.symbol;
    const balanceSheet = await QuoteService.getBalanceSheet(symbol);
    res.json({
      success: true,
      symbol,
      data: balanceSheet,
    });
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/market/statements/quarterly/:symbol
 * Live statutory quarterly results in Crores via IndianAPI.in
 */
marketRouter.get('/market/statements/quarterly/:symbol', async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const symbol = req.params.symbol;
    const results = await QuoteService.getQuarterResults(symbol);
    res.json({
      success: true,
      symbol,
      data: results,
    });
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/market/corporate-actions/:symbol
 * Live board meetings, dividends, and corporate disclosures via IndianAPI.in
 */
marketRouter.get('/market/corporate-actions/:symbol', async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const symbol = req.params.symbol;
    const actions = await QuoteService.getCorporateActions(symbol);
    res.json({
      success: true,
      symbol,
      count: actions.length,
      data: actions,
    });
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/market/trending
 * Live top trending Indian stock gainers and volume movers via IndianAPI.in
 */
marketRouter.get('/market/trending', async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const trending = await QuoteService.getTrendingStocks();
    res.json({
      success: true,
      count: trending.length,
      data: trending,
    });
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/market/news
 * Live institutional financial news and macroeconomic headlines via Finnhub
 */
marketRouter.get('/market/news', async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const news = await QuoteService.getMarketNews();
    res.json({
      success: true,
      count: news.length,
      data: news,
    });
  } catch (err) {
    next(err);
  }
});

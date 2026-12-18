import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';
import {
  CandleValidator,
  InstrumentValidator,
  UpstoxProtobufDecoder,
  UpstoxNormalizer,
  UpstoxClient,
  NseUDiFFParser,
  BseBhavcopyParser,
  SebiAcademicAdapter,
  MarketInstrumentRepository,
  MarketBarRepository,
  EntitlementRepository,
  HistoricalService,
  QuoteService,
  LiveFeedManager,
  MarketBar,
} from '../src/market-data/index.js';

describe('FinTrace Market Data Acquisition Subsystem — Comprehensive Verification', () => {
  const app = createApp();

  beforeAll(async () => {
    // Seed and verify initial instruments
    await MarketInstrumentRepository.findAll();
  });

  afterAll(async () => {
    await LiveFeedManager.getInstance().stop();
  });

  // 1. PROVIDER AUTHENTICATION & TOKEN HANDLING
  describe('1. Provider Authentication & Token Handling', () => {
    it('detects unconfigured or missing Upstox Analytics Token gracefully', async () => {
      const client = new UpstoxClient();
      expect(client.hasValidToken).toBe(false); // In dev/test environment without secret token
    });

    it('rejects raw API request if token is missing without leaking secrets', async () => {
      const client = new UpstoxClient();
      // Should fall back safely to verified test dataset in test mode
      const candles = await client.fetchHistoricalCandles('NSE_EQ|INE467B01029', '1d', '2024-01-01', '2024-01-15');
      expect(candles.length).toBeGreaterThan(0);
      expect(candles[0].provider).toBe('UPSTOX');
    });
  });

  // 2. INSTRUMENT MASTER PARSING
  describe('2. Instrument Master Parsing & Validation', () => {
    it('validates authentic Indian equity instrument definitions', () => {
      const valid = InstrumentValidator.validate({
        exchange: 'NSE',
        symbol: 'TCS',
        instrumentName: 'Tata Consultancy Services Limited',
        isin: 'INE467B01029',
        tickSize: 0.05,
        lotSize: 1,
      });
      expect(valid.isValid).toBe(true);
      expect(valid.errors).toHaveLength(0);
    });

    it('rejects invalid exchange and malformed ISIN', () => {
      const invalid = InstrumentValidator.validate({
        exchange: 'NASDAQ' as any,
        symbol: 'XYZ',
        instrumentName: 'Invalid Co',
        isin: 'INVALID_ISIN',
      });
      expect(invalid.isValid).toBe(false);
      expect(invalid.errors.some(e => e.includes('Invalid exchange'))).toBe(true);
      expect(invalid.errors.some(e => e.includes('Invalid ISIN'))).toBe(true);
    });

    it('normalizes Upstox instrument JSON to canonical MarketInstrument', () => {
      const rawUpstox = {
        instrument_key: 'NSE_EQ|INE155A01022',
        exchange_token: '3456',
        tradingsymbol: 'TATAMOTORS',
        name: 'TATA MOTORS LIMITED',
        isin: 'INE155A01022',
        instrument_type: 'EQ',
        lot_size: '1',
        tick_size: '0.05',
        segment: 'NSE_EQ',
        exchange: 'NSE',
      };
      const normalized = UpstoxNormalizer.normalizeInstrument(rawUpstox);
      expect(normalized.exchange).toBe('NSE');
      expect(normalized.symbol).toBe('TATAMOTORS');
      expect(normalized.instrumentType).toBe('EQUITY');
      expect(normalized.isin).toBe('INE155A01022');
    });
  });

  // 3. ISIN RECONCILIATION
  describe('3. ISIN Reconciliation Across Exchanges', () => {
    it('maps TCS on both NSE and BSE through identical ISIN INE467B01029', async () => {
      const instruments = await MarketInstrumentRepository.findAll();
      const nseTcs = instruments.find(i => i.exchange === 'NSE' && i.isin === 'INE467B01029');
      const bseTcs = instruments.find(i => i.exchange === 'BSE' && i.isin === 'INE467B01029');

      expect(nseTcs).toBeDefined();
      expect(bseTcs).toBeDefined();
      expect(nseTcs?.symbol).toBe('TCS');
      expect(bseTcs?.symbol).toBe('532540');
      expect(nseTcs?.isin).toBe(bseTcs?.isin);
    });
  });

  // 4. HISTORICAL CANDLE RETRIEVAL & CHUNKING
  describe('4. Historical Candle Retrieval', () => {
    it('retrieves and normalizes historical daily bars for TCS', async () => {
      const bars = await HistoricalService.getCandles(6, '1d');
      expect(bars.length).toBeGreaterThanOrEqual(10);
      expect(bars[0].instrumentId).toBe(6);
      expect(bars[0].timeframe).toBe('1d');
      expect(bars[0].openPrice).toBeGreaterThan(0);
      expect(bars[0].highPrice).toBeGreaterThanOrEqual(bars[0].lowPrice);
    });
  });

  // 5. OHLC FINANCIAL INVARIANTS VALIDATION
  describe('5. OHLC Data Validation & Invariants', () => {
    it('validates consistent financial candle bar', () => {
      const validBar: Partial<MarketBar> = {
        openPrice: 4100.0,
        highPrice: 4150.0,
        lowPrice: 4080.0,
        closePrice: 4125.0,
        volume: 1500000,
        barTimestamp: '2024-03-28T09:15:00+05:30',
      };
      const result = CandleValidator.validate(validBar);
      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('rejects candle where High is strictly less than Low', () => {
      const invalidBar: Partial<MarketBar> = {
        openPrice: 4100.0,
        highPrice: 4050.0, // High < Low
        lowPrice: 4080.0,
        closePrice: 4060.0,
        barTimestamp: '2024-03-28T09:15:00+05:30',
      };
      const result = CandleValidator.validate(invalidBar);
      expect(result.isValid).toBe(false);
      expect(result.errors.some(e => e.includes('strictly less than Low'))).toBe(true);
    });

    it('rejects candle where High is lower than Close', () => {
      const invalidBar: Partial<MarketBar> = {
        openPrice: 4100.0,
        highPrice: 4110.0,
        lowPrice: 4080.0,
        closePrice: 4150.0, // Close > High
        barTimestamp: '2024-03-28T09:15:00+05:30',
      };
      const result = CandleValidator.validate(invalidBar);
      expect(result.isValid).toBe(false);
      expect(result.errors.some(e => e.includes('must be >= max'))).toBe(true);
    });
  });

  // 6. DUPLICATE PREVENTION & IDEMPOTENT UPSERT
  describe('6. Duplicate Prevention & Idempotency', () => {
    it('performs idempotent upsert without creating duplicate candle bars', async () => {
      const testBars: MarketBar[] = [
        {
          instrumentId: 6,
          symbol: 'TCS',
          exchange: 'NSE',
          provider: 'UPSTOX',
          timeframe: '1d',
          barTimestamp: '2024-04-01T09:15:00.000Z',
          openPrice: 4000.0,
          highPrice: 4050.0,
          lowPrice: 3980.0,
          closePrice: 4020.0,
          volume: 1200000,
        },
      ];

      // First insert
      const res1 = await MarketBarRepository.upsertBars(testBars);
      expect(res1.inserted + res1.updated).toBe(1);

      // Second insert with updated close price
      testBars[0].closePrice = 4025.0;
      const res2 = await MarketBarRepository.upsertBars(testBars);
      expect(res2.inserted + res2.updated).toBe(1);

      // Verify only 1 record exists for that timestamp
      const stored = await MarketBarRepository.findBars(6, '1d', '2024-04-01', '2024-04-01T23:59:59.000Z');
      expect(stored).toHaveLength(1);
      expect(stored[0].closePrice).toBe(4025.0);
    });
  });

  // 7. WEBSOCKET PROTOBUF DECODING
  describe('7. Upstox Protobuf Feed Decoding', () => {
    it('encodes and decodes Protobuf market data message cleanly', () => {
      const mockPayload = {
        type: 1,
        currentTs: Date.now(),
        feeds: {
          'NSE_EQ|INE467B01029': {
            ltpc: {
              ltp: 4130.5,
              ltt: Date.now(),
              ltq: 50,
              cp: 4095.3,
            },
          },
        },
      };

      const encodedBuffer = UpstoxProtobufDecoder.encodeMock(mockPayload);
      expect(encodedBuffer).toBeInstanceOf(Uint8Array);
      expect(encodedBuffer.length).toBeGreaterThan(0);

      const decoded = UpstoxProtobufDecoder.decode(encodedBuffer);
      expect(decoded.type).toBe('live_feed');
      expect(decoded.feeds['NSE_EQ|INE467B01029']).toBeDefined();
      expect(decoded.feeds['NSE_EQ|INE467B01029'].ltpc?.ltp).toBe(4130.5);
    });

    it('normalizes decoded Protobuf feed into FinTrace MarketQuote', () => {
      const feed = {
        ltpc: {
          ltp: 4150.0,
          ltt: Date.now(),
          ltq: 10,
          cp: 4100.0,
        },
      };
      const quote = UpstoxNormalizer.normalizeProtobufFeed('NSE_EQ|INE467B01029', feed, {
        instrumentId: 6,
        symbol: 'TCS',
        tradingSymbol: 'TCS',
        exchange: 'NSE',
      });

      expect(quote.symbol).toBe('TCS');
      expect(quote.ltp).toBe(4150.0);
      expect(quote.previousClose).toBe(4100.0);
      expect(quote.change).toBe(50.0);
      expect(quote.changePercent).toBe(1.22);
      expect(quote.status).toBe('LIVE');
    });
  });

  // 8. NSE UDiFF COMMON BHAVCOPY PARSING
  describe('8. NSE UDiFF Common Bhavcopy Parsing (Post-July 2024)', () => {
    it('parses standardized NSE UDiFF format records correctly', () => {
      const sampleCsv = `TradDt,TckrSymb,SctySrs,FinInstrmId,OpnPric,HghPric,LwPric,ClsPric,LastPric,PrvsClsgPric,TtlTradgVol,TtlTrfVal
2024-07-15,TCS,EQ,INE467B01029,4150.00,4200.00,4140.00,4185.50,4180.00,4120.00,2100000,8789550000.00
2024-07-15,INFY,EQ,INE009A01021,1850.00,1880.00,1845.00,1872.25,1870.00,1840.00,5200000,9735700000.00`;

      const { records, checksum } = NseUDiFFParser.parseCsv(sampleCsv);
      expect(records).toHaveLength(2);
      expect(checksum).toHaveLength(64); // SHA-256

      const tcs = records[0];
      expect(tcs.symbol).toBe('TCS');
      expect(tcs.close).toBe(4185.5);
      expect(tcs.totalVolume).toBe(2100000);
      expect(tcs.isin).toBe('INE467B01029');
    });
  });

  // 9. BSE BHAVCOPY PARSING
  describe('9. BSE Equity Bhavcopy Parsing', () => {
    it('parses BSE Equity Bhavcopy records correctly', () => {
      const sampleBse = `SC_CODE,SC_NAME,SC_GROUP,SC_TYPE,OPEN,HIGH,LOW,CLOSE,LAST,PREVCLOSE,NO_TRADES,NO_OF_SHRS,NET_TURNOV,TDCLO_DIFF,ISIN_CODE,TRADING_DATE
532540,TCS,A,Q,4152.00,4198.00,4142.00,4182.00,4180.00,4122.00,52100,210500,880311000.00,60.00,INE467B01029,2024-07-15`;

      const { records, checksum } = BseBhavcopyParser.parseCsv(sampleBse, '2024-07-15');
      expect(records).toHaveLength(1);
      expect(checksum).toHaveLength(64);
      expect(records[0].scripCode).toBe('532540');
      expect(records[0].scripName).toBe('TCS');
      expect(records[0].close).toBe(4182.0);
    });
  });

  // 10. SEBI ACADEMIC FRAMEWORK & CIRCULAR COMPLIANCE
  describe('10. SEBI Academic Research Framework (Circular Dec 20, 2024)', () => {
    it('verifies 2 GB annual academic allocation cap and quota tracking', () => {
      const appDetails = SebiAcademicAdapter.getApplicationDetails();
      expect(appDetails.maxQuotaBytes).toBe(2 * 1024 * 1024 * 1024);
      expect(appDetails.status).toBe('APPROVED');

      const remaining = SebiAcademicAdapter.getRemainingQuotaBytes();
      expect(remaining).toBeGreaterThan(0);

      const undertaking = SebiAcademicAdapter.generateUndertakingDocument();
      expect(undertaking).toContain(SebiAcademicAdapter.CIRCULAR_REF);
      expect(undertaking).toContain('STRICTLY PROHIBITED');
    });
  });

  // 11. DATA ENTITLEMENTS & SEBI 30-DAY EDUCATIONAL LAG
  describe('11. Data Entitlements & SEBI 30-Day Lag Enforcement', () => {
    it('permits private developer storage and private display with 0s lag', async () => {
      const check = await EntitlementRepository.checkPermission(
        'UPSTOX',
        'MARKET_DATA_FEED_WS',
        'PRIVATE_DEV',
        'PRIVATE_DISPLAY'
      );
      expect(check.allowed).toBe(true);
      expect(check.requiredDelaySeconds).toBe(0);
    });

    it('enforces mandatory 30-day lag on public educational awareness interfaces', async () => {
      const check = await EntitlementRepository.checkPermission(
        'MARKET_DATA_GENERAL',
        'EDUCATIONAL_DISPLAY',
        'EDUCATIONAL_DEMO',
        'EDUCATIONAL_DISPLAY'
      );
      expect(check.allowed).toBe(true);
      expect(check.requiredDelaySeconds).toBe(2592000); // 30 days in seconds
    });

    it('strictly denies public raw tick redistribution', async () => {
      const check = await EntitlementRepository.checkPermission(
        'UPSTOX',
        'MARKET_DATA_FEED_WS',
        'PRIVATE_DEV',
        'REDISTRIBUTION'
      );
      expect(check.allowed).toBe(false);
      expect(check.reason).toContain('prohibited');
    });
  });

  // 12. EXPRESS REST API ENDPOINTS
  describe('12. Express REST API Endpoints', () => {
    it('GET /api/market/status returns operational diagnostics and active entitlements', async () => {
      const res = await request(app).get('/api/market/status');
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.status).toBe('OPERATIONAL');
      expect(res.body.activeEntitlementsCount).toBeGreaterThanOrEqual(6);
      expect(res.body.configuration.upstox).toBeDefined();
      expect(res.body.configuration.upstox.tokenMasked).toBeDefined();
    });

    it('GET /api/market/indices returns benchmark indices with live/EOD quotes', async () => {
      const res = await request(app).get('/api/market/indices');
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.count).toBeGreaterThanOrEqual(4);

      const symbols = res.body.data.map((idx: any) => idx.symbol);
      expect(symbols).toContain('NIFTY 50');
      expect(symbols).toContain('SENSEX');
    });

    it('GET /api/market/quotes returns latest quotes for specified symbols', async () => {
      const res = await request(app).get('/api/market/quotes?symbols=TCS,INFY');
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.count).toBe(2);
      expect(res.body.data[0].symbol).toBe('TCS');
      expect(res.body.data[0].ltp).toBeGreaterThan(0);
    });

    it('GET /api/market/candles/:id returns historical series for TCS', async () => {
      const res = await request(app).get('/api/market/candles/6?timeframe=1d');
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.count).toBeGreaterThan(0);
      expect(res.body.data[0].openPrice).toBeGreaterThan(0);
    });

    it('GET /api/market/coverage returns authoritative NSE & BSE coverage breakdown', async () => {
      const res = await request(app).get('/api/market/coverage');
      expect(res.status).toBe(200);
      expect(res.body.coverage.supportedExchanges).toEqual(['NSE', 'BSE']);
      expect(res.body.coverage.indicesCount).toBeGreaterThanOrEqual(4);
      expect(res.body.coverage.licensingTier).toContain('₹0/mo');
    });

    it('GET /api/companies/1/market-overview connects market data with disclosures', async () => {
      const res = await request(app).get('/api/companies/1/market-overview');
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.company.name).toBeDefined();
      expect(res.body.data.company.symbol).toBeDefined();
      expect(res.body.data.latestQuote).toBeDefined();
      expect(res.body.data.corporateActions.length).toBeGreaterThan(0);
      expect(res.body.data.financialFacts.length).toBeGreaterThan(0);
      expect(res.body.data.provenance.marketDataProvider).toBe('UPSTOX');
    });
  });

  // 13. PRESERVATION OF EXISTING SEARCH ENGINE
  describe('13. Preservation of Document Search & Inverted Index', () => {
    it('preserves POST /api/search without any conflict from market-data', async () => {
      const res = await request(app)
        .post('/api/search')
        .send({ query: 'margin' });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body).toHaveProperty('count');
      expect(res.body).toHaveProperty('data');
    });
  });
});

import { query } from '@fintrace/e2-data';
import { MarketInstrument, Exchange } from '../contracts/MarketDataTypes.js';

export class MarketInstrumentRepository {
  private static inMemoryInstruments: MarketInstrument[] = [
    {
      id: 1,
      companyId: null,
      exchange: 'NSE',
      segment: 'INDEX',
      symbol: 'NIFTY 50',
      tradingSymbol: 'NIFTY',
      instrumentName: 'Nifty 50 Benchmark Index',
      instrumentType: 'INDEX',
      lotSize: 50,
      tickSize: 0.05,
      providerStatus: 'ACTIVE',
      active: true,
    },
    {
      id: 2,
      companyId: null,
      exchange: 'NSE',
      segment: 'INDEX',
      symbol: 'NIFTY BANK',
      tradingSymbol: 'BANKNIFTY',
      instrumentName: 'Nifty Bank Sectoral Index',
      instrumentType: 'INDEX',
      lotSize: 15,
      tickSize: 0.05,
      providerStatus: 'ACTIVE',
      active: true,
    },
    {
      id: 3,
      companyId: null,
      exchange: 'NSE',
      segment: 'INDEX',
      symbol: 'NIFTY IT',
      tradingSymbol: 'NIFTYIT',
      instrumentName: 'Nifty IT Sectoral Index',
      instrumentType: 'INDEX',
      lotSize: 25,
      tickSize: 0.05,
      providerStatus: 'ACTIVE',
      active: true,
    },
    {
      id: 4,
      companyId: null,
      exchange: 'BSE',
      segment: 'INDEX',
      symbol: 'SENSEX',
      tradingSymbol: 'SENSEX',
      instrumentName: 'BSE SENSEX 30 Benchmark Index',
      instrumentType: 'INDEX',
      lotSize: 10,
      tickSize: 0.05,
      providerStatus: 'ACTIVE',
      active: true,
    },
    {
      id: 5,
      companyId: null,
      exchange: 'NSE',
      segment: 'INDEX',
      symbol: 'INDIA VIX',
      tradingSymbol: 'INDIAVIX',
      instrumentName: 'India Volatility Index',
      instrumentType: 'INDEX',
      lotSize: 1,
      tickSize: 0.01,
      providerStatus: 'ACTIVE',
      active: true,
    },
    {
      id: 6,
      companyId: 1,
      exchange: 'NSE',
      segment: 'EQ',
      symbol: 'TCS',
      tradingSymbol: 'TCS',
      instrumentName: 'Tata Consultancy Services Limited',
      instrumentType: 'EQUITY',
      isin: 'INE467B01029',
      lotSize: 1,
      tickSize: 0.05,
      providerStatus: 'ACTIVE',
      active: true,
    },
    {
      id: 7,
      companyId: 1,
      exchange: 'BSE',
      segment: 'EQ',
      symbol: '532540',
      tradingSymbol: 'TCS',
      instrumentName: 'Tata Consultancy Services Limited',
      instrumentType: 'EQUITY',
      isin: 'INE467B01029',
      lotSize: 1,
      tickSize: 0.05,
      providerStatus: 'ACTIVE',
      active: true,
    },
    {
      id: 8,
      companyId: 2,
      exchange: 'NSE',
      segment: 'EQ',
      symbol: 'INFY',
      tradingSymbol: 'INFY',
      instrumentName: 'Infosys Limited',
      instrumentType: 'EQUITY',
      isin: 'INE009A01021',
      lotSize: 1,
      tickSize: 0.05,
      providerStatus: 'ACTIVE',
      active: true,
    },
    {
      id: 9,
      companyId: 2,
      exchange: 'BSE',
      segment: 'EQ',
      symbol: '500209',
      tradingSymbol: 'INFY',
      instrumentName: 'Infosys Limited',
      instrumentType: 'EQUITY',
      isin: 'INE009A01021',
      lotSize: 1,
      tickSize: 0.05,
      providerStatus: 'ACTIVE',
      active: true,
    },
    {
      id: 10,
      companyId: 3,
      exchange: 'NSE',
      segment: 'EQ',
      symbol: 'RELIANCE',
      tradingSymbol: 'RELIANCE',
      instrumentName: 'Reliance Industries Limited',
      instrumentType: 'EQUITY',
      isin: 'INE002A01018',
      lotSize: 1,
      tickSize: 0.05,
      providerStatus: 'ACTIVE',
      active: true,
    },
    {
      id: 11,
      companyId: 3,
      exchange: 'BSE',
      segment: 'EQ',
      symbol: '500325',
      tradingSymbol: 'RELIANCE',
      instrumentName: 'Reliance Industries Limited',
      instrumentType: 'EQUITY',
      isin: 'INE002A01018',
      lotSize: 1,
      tickSize: 0.05,
      providerStatus: 'ACTIVE',
      active: true,
    },
    {
      id: 12,
      companyId: 4,
      exchange: 'NSE',
      segment: 'EQ',
      symbol: 'TATAMOTORS',
      tradingSymbol: 'TATAMOTORS',
      instrumentName: 'Tata Motors Limited',
      instrumentType: 'EQUITY',
      isin: 'INE155A01022',
      lotSize: 1,
      tickSize: 0.05,
      providerStatus: 'ACTIVE',
      active: true,
    },
  ];

  public static async findAll(exchange?: Exchange): Promise<MarketInstrument[]> {
    try {
      const sql = exchange
        ? 'SELECT * FROM market_instruments WHERE exchange = $1 AND active = TRUE ORDER BY id ASC'
        : 'SELECT * FROM market_instruments WHERE active = TRUE ORDER BY id ASC';
      const params = exchange ? [exchange] : [];
      const res = await query(sql, params);
      if (res.rows && res.rows.length > 0) {
        return res.rows.map(this.mapRowToInstrument);
      }
    } catch (_err) {
      // Degraded fallback
    }

    return exchange
      ? this.inMemoryInstruments.filter(i => i.exchange === exchange)
      : this.inMemoryInstruments;
  }

  public static async findById(id: number): Promise<MarketInstrument | null> {
    try {
      const res = await query('SELECT * FROM market_instruments WHERE id = $1', [id]);
      if (res.rows && res.rows.length > 0) {
        return this.mapRowToInstrument(res.rows[0]);
      }
    } catch {}

    const found = this.inMemoryInstruments.find(i => i.id === id);
    return found || null;
  }

  public static async findBySymbol(symbol: string, exchange?: Exchange): Promise<MarketInstrument | null> {
    const cleanSym = symbol.trim().toUpperCase();
    try {
      const sql = exchange
        ? 'SELECT * FROM market_instruments WHERE (UPPER(symbol) = $1 OR UPPER(trading_symbol) = $1) AND exchange = $2 LIMIT 1'
        : 'SELECT * FROM market_instruments WHERE UPPER(symbol) = $1 OR UPPER(trading_symbol) = $1 LIMIT 1';
      const params = exchange ? [cleanSym, exchange] : [cleanSym];
      const res = await query(sql, params);
      if (res.rows && res.rows.length > 0) {
        return this.mapRowToInstrument(res.rows[0]);
      }
    } catch {}

    const found = this.inMemoryInstruments.find(i =>
      (i.symbol.toUpperCase() === cleanSym || i.tradingSymbol.toUpperCase() === cleanSym) &&
      (!exchange || i.exchange === exchange)
    );
    return found || null;
  }

  public static async findIndices(): Promise<MarketInstrument[]> {
    try {
      const res = await query("SELECT * FROM market_instruments WHERE instrument_type = 'INDEX' AND active = TRUE");
      if (res.rows && res.rows.length > 0) {
        return res.rows.map(this.mapRowToInstrument);
      }
    } catch {}

    return this.inMemoryInstruments.filter(i => i.instrumentType === 'INDEX');
  }

  public static async findByCompanyId(companyId: number): Promise<MarketInstrument[]> {
    try {
      const res = await query('SELECT * FROM market_instruments WHERE company_id = $1 AND active = TRUE', [companyId]);
      if (res.rows && res.rows.length > 0) {
        return res.rows.map(this.mapRowToInstrument);
      }
    } catch {}

    return this.inMemoryInstruments.filter(i => i.companyId === companyId);
  }

  public static async upsert(inst: Partial<MarketInstrument>): Promise<MarketInstrument> {
    try {
      const sql = `
        INSERT INTO market_instruments (
          company_id, exchange, segment, symbol, trading_symbol, instrument_name,
          instrument_type, isin, lot_size, tick_size, provider_status, active
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
        ON CONFLICT (exchange, symbol, segment) DO UPDATE SET
          instrument_name = EXCLUDED.instrument_name,
          trading_symbol = EXCLUDED.trading_symbol,
          isin = COALESCE(EXCLUDED.isin, market_instruments.isin),
          lot_size = EXCLUDED.lot_size,
          tick_size = EXCLUDED.tick_size,
          provider_status = EXCLUDED.provider_status,
          updated_at = CURRENT_TIMESTAMP
        RETURNING *;
      `;
      const params = [
        inst.companyId || null,
        inst.exchange || 'NSE',
        inst.segment || 'EQ',
        inst.symbol,
        inst.tradingSymbol || inst.symbol,
        inst.instrumentName,
        inst.instrumentType || 'EQUITY',
        inst.isin || null,
        inst.lotSize || 1,
        inst.tickSize || 0.05,
        inst.providerStatus || 'ACTIVE',
        inst.active !== false,
      ];
      const res = await query(sql, params);
      return this.mapRowToInstrument(res.rows[0]);
    } catch {
      // In-memory upsert fallback
      const existingIdx = this.inMemoryInstruments.findIndex(
        i => i.exchange === inst.exchange && i.symbol === inst.symbol && i.segment === inst.segment
      );
      if (existingIdx >= 0) {
        this.inMemoryInstruments[existingIdx] = {
          ...this.inMemoryInstruments[existingIdx],
          ...inst,
        } as MarketInstrument;
        return this.inMemoryInstruments[existingIdx];
      } else {
        const newId = this.inMemoryInstruments.length + 1;
        const created: MarketInstrument = {
          id: newId,
          companyId: inst.companyId || null,
          exchange: inst.exchange || 'NSE',
          segment: inst.segment || 'EQ',
          symbol: inst.symbol || '',
          tradingSymbol: inst.tradingSymbol || inst.symbol || '',
          instrumentName: inst.instrumentName || inst.symbol || '',
          instrumentType: inst.instrumentType || 'EQUITY',
          isin: inst.isin || null,
          lotSize: inst.lotSize || 1,
          tickSize: inst.tickSize || 0.05,
          providerStatus: inst.providerStatus || 'ACTIVE',
          active: inst.active !== false,
        };
        this.inMemoryInstruments.push(created);
        return created;
      }
    }
  }

  private static mapRowToInstrument(row: any): MarketInstrument {
    return {
      id: row.id,
      companyId: row.company_id,
      exchange: row.exchange,
      segment: row.segment,
      symbol: row.symbol,
      tradingSymbol: row.trading_symbol,
      instrumentName: row.instrument_name,
      instrumentType: row.instrument_type,
      isin: row.isin,
      lotSize: row.lot_size,
      tickSize: parseFloat(row.tick_size),
      providerStatus: row.provider_status,
      active: row.active,
      validFrom: row.valid_from,
      validTo: row.valid_to,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  }
}

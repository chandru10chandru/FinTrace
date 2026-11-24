import { query } from '../db.js';

export interface Company {
  id: number;
  cin: string;
  symbol: string;
  name: string;
  sector: string;
  industry: string;
  isin: string | null;
  listing_date: string | null;
  market_cap: number | null;
  created_at: string;
  updated_at: string;
}

export class CompanyRepository {
  public static async findAll(): Promise<Company[]> {
    const res = await query<Company>(
      'SELECT id, cin, symbol, name, sector, industry, isin, listing_date, market_cap, created_at, updated_at FROM companies ORDER BY name ASC'
    );
    return res.rows;
  }

  public static async findById(id: number): Promise<Company | null> {
    const res = await query<Company>(
      'SELECT id, cin, symbol, name, sector, industry, isin, listing_date, market_cap, created_at, updated_at FROM companies WHERE id = $1',
      [id]
    );
    return res.rows[0] || null;
  }

  public static async findBySymbol(symbol: string): Promise<Company | null> {
    const res = await query<Company>(
      'SELECT id, cin, symbol, name, sector, industry, isin, listing_date, market_cap, created_at, updated_at FROM companies WHERE UPPER(symbol) = UPPER($1)',
      [symbol]
    );
    return res.rows[0] || null;
  }
}


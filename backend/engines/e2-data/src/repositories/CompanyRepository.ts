import { query } from '../db.js';
import {
  INDIAN_LISTED_COMPANIES,
  findCompanyBySymbol as findInMaster,
  searchCompanies as searchInMaster,
  ListedCompany,
} from '../data/IndianCompaniesUniverse.js';

export interface Company {
  id: number;
  cin: string;
  symbol: string;
  name: string;
  sector: string;
  industry: string;
  isin: string | null;
  listing_date: string | null;
  market_cap?: number | null;
  created_at?: string;
  updated_at?: string;
  filingCount?: number;
}

export class CompanyRepository {
  public static async findAll(): Promise<Company[]> {
    try {
      const res = await query<Company>(
        'SELECT id, cin, symbol, name, sector, industry, isin, listing_date, market_cap, created_at, updated_at FROM companies ORDER BY name ASC'
      );
      if (res && res.rows && res.rows.length >= 500) {
        return res.rows;
      }
    } catch {
      // Postgres unavailable or empty, fall through to master database
    }
    return INDIAN_LISTED_COMPANIES as Company[];
  }

  public static async findById(id: number): Promise<Company | null> {
    try {
      const res = await query<Company>(
        'SELECT id, cin, symbol, name, sector, industry, isin, listing_date, market_cap, created_at, updated_at FROM companies WHERE id = $1',
        [id]
      );
      if (res && res.rows[0]) return res.rows[0];
    } catch {}

    const found = INDIAN_LISTED_COMPANIES.find((c) => c.id === id);
    return (found as Company) || null;
  }

  public static async findBySymbol(symbol: string): Promise<Company | null> {
    if (!symbol) return null;
    try {
      const res = await query<Company>(
        'SELECT id, cin, symbol, name, sector, industry, isin, listing_date, market_cap, created_at, updated_at FROM companies WHERE UPPER(symbol) = UPPER($1)',
        [symbol.trim()]
      );
      if (res && res.rows[0]) return res.rows[0];
    } catch {}

    const found = findInMaster(symbol);
    return (found as Company) || null;
  }

  public static search(queryStr: string, limit = 50): Company[] {
    return searchInMaster(queryStr, limit) as Company[];
  }
}

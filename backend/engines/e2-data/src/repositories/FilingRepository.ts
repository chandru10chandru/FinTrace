import { query } from '../db.js';

export interface FilingSectionDetail {
  id: number;
  filing_id: number;
  company_id: number;
  company_symbol: string;
  company_name: string;
  filing_title: string;
  filing_type: string;
  fiscal_year: string;
  quarter: string | null;
  publication_date: string;
  source_url: string | null;
  section_number: number;
  section_title: string;
  content: string;
  word_count: number;
  sha256_hash: string;
}

export class FilingRepository {
  /**
   * Retrieves all filing sections joined with company and filing metadata for search indexing.
   */
  public static async findAllSectionsForIndex(): Promise<FilingSectionDetail[]> {
    const sql = `
      SELECT 
        fs.id,
        fs.filing_id,
        c.id AS company_id,
        c.symbol AS company_symbol,
        c.name AS company_name,
        f.title AS filing_title,
        f.filing_type,
        f.fiscal_year,
        f.quarter,
        f.publication_date,
        f.source_url,
        fs.section_number,
        fs.section_title,
        fs.content,
        fs.word_count,
        fs.sha256_hash
      FROM filing_sections fs
      JOIN filings f ON fs.filing_id = f.id
      JOIN companies c ON f.company_id = c.id
      ORDER BY c.symbol ASC, f.fiscal_year DESC, fs.section_number ASC
    `;
    const res = await query<FilingSectionDetail>(sql);
    return res.rows;
  }

  public static async findSectionById(id: number): Promise<FilingSectionDetail | null> {
    const sql = `
      SELECT 
        fs.id,
        fs.filing_id,
        c.id AS company_id,
        c.symbol AS company_symbol,
        c.name AS company_name,
        f.title AS filing_title,
        f.filing_type,
        f.fiscal_year,
        f.quarter,
        f.publication_date,
        f.source_url,
        fs.section_number,
        fs.section_title,
        fs.content,
        fs.word_count,
        fs.sha256_hash
      FROM filing_sections fs
      JOIN filings f ON fs.filing_id = f.id
      JOIN companies c ON f.company_id = c.id
      WHERE fs.id = $1
    `;
    const res = await query<FilingSectionDetail>(sql, [id]);
    return res.rows[0] || null;
  }
}


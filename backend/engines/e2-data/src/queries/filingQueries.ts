export const FILING_QUERIES = {
  SELECT_ALL_SECTIONS_FOR_INDEX: `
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
  `,
  SELECT_SECTION_BY_ID: `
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
  `,
};

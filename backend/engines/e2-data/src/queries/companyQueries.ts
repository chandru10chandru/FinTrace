export const COMPANY_QUERIES = {
  SELECT_ALL: 'SELECT id, cin, symbol, name, sector, industry, isin, listing_date, market_cap, created_at, updated_at FROM companies ORDER BY name ASC',
  SELECT_BY_ID: 'SELECT id, cin, symbol, name, sector, industry, isin, listing_date, market_cap, created_at, updated_at FROM companies WHERE id = $1',
  SELECT_BY_SYMBOL: 'SELECT id, cin, symbol, name, sector, industry, isin, listing_date, market_cap, created_at, updated_at FROM companies WHERE UPPER(symbol) = UPPER($1)',
};

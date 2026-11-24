-- FinTrace Market Data Seed Data
-- Subsystem: Unified Indian Financial Market Data Module
-- Seed 002: Indices, Listed Equities, Provider Mappings, Entitlements & Sources

-- 1. Market Indices (NSE & BSE)
INSERT INTO market_instruments (exchange, segment, symbol, trading_symbol, instrument_name, instrument_type, lot_size, tick_size, provider_status, active)
VALUES
('NSE', 'INDEX', 'NIFTY 50', 'NIFTY', 'Nifty 50 Benchmark Index', 'INDEX', 50, 0.05, 'ACTIVE', TRUE),
('NSE', 'INDEX', 'NIFTY BANK', 'BANKNIFTY', 'Nifty Bank Sectoral Index', 'INDEX', 15, 0.05, 'ACTIVE', TRUE),
('NSE', 'INDEX', 'NIFTY IT', 'NIFTYIT', 'Nifty IT Sectoral Index', 'INDEX', 25, 0.05, 'ACTIVE', TRUE),
('BSE', 'INDEX', 'SENSEX', 'SENSEX', 'BSE SENSEX 30 Benchmark Index', 'INDEX', 10, 0.05, 'ACTIVE', TRUE),
('NSE', 'INDEX', 'INDIA VIX', 'INDIAVIX', 'India Volatility Index', 'INDEX', 1, 0.01, 'ACTIVE', TRUE)
ON CONFLICT (exchange, symbol, segment) DO NOTHING;

-- 2. Equities for Core Companies
-- TCS on NSE and BSE
INSERT INTO market_instruments (company_id, exchange, segment, symbol, trading_symbol, instrument_name, instrument_type, isin, lot_size, tick_size, provider_status, active)
VALUES
((SELECT id FROM companies WHERE symbol = 'TCS'), 'NSE', 'EQ', 'TCS', 'TCS', 'Tata Consultancy Services Limited', 'EQUITY', 'INE467B01029', 1, 0.05, 'ACTIVE', TRUE),
((SELECT id FROM companies WHERE symbol = 'TCS'), 'BSE', 'EQ', '532540', 'TCS', 'Tata Consultancy Services Limited', 'EQUITY', 'INE467B01029', 1, 0.05, 'ACTIVE', TRUE),

-- INFY on NSE and BSE
((SELECT id FROM companies WHERE symbol = 'INFY'), 'NSE', 'EQ', 'INFY', 'INFY', 'Infosys Limited', 'EQUITY', 'INE009A01021', 1, 0.05, 'ACTIVE', TRUE),
((SELECT id FROM companies WHERE symbol = 'INFY'), 'BSE', 'EQ', '500209', 'INFY', 'Infosys Limited', 'EQUITY', 'INE009A01021', 1, 0.05, 'ACTIVE', TRUE),

-- RELIANCE on NSE and BSE
((SELECT id FROM companies WHERE symbol = 'RELIANCE'), 'NSE', 'EQ', 'RELIANCE', 'RELIANCE', 'Reliance Industries Limited', 'EQUITY', 'INE002A01018', 1, 0.05, 'ACTIVE', TRUE),
((SELECT id FROM companies WHERE symbol = 'RELIANCE'), 'BSE', 'EQ', '500325', 'RELIANCE', 'Reliance Industries Limited', 'EQUITY', 'INE002A01018', 1, 0.05, 'ACTIVE', TRUE)
ON CONFLICT (exchange, symbol, segment) DO NOTHING;

-- 3. Provider Instrument Mappings (Upstox Instrument Keys)
INSERT INTO provider_instrument_mappings (instrument_id, provider, provider_instrument_key, exchange_token)
SELECT id, 'UPSTOX', 'NSE_INDEX|Nifty 50', '17' FROM market_instruments WHERE symbol = 'NIFTY 50' AND exchange = 'NSE'
ON CONFLICT (provider, provider_instrument_key) DO NOTHING;

INSERT INTO provider_instrument_mappings (instrument_id, provider, provider_instrument_key, exchange_token)
SELECT id, 'UPSTOX', 'NSE_INDEX|Nifty Bank', '23' FROM market_instruments WHERE symbol = 'NIFTY BANK' AND exchange = 'NSE'
ON CONFLICT (provider, provider_instrument_key) DO NOTHING;

INSERT INTO provider_instrument_mappings (instrument_id, provider, provider_instrument_key, exchange_token)
SELECT id, 'UPSTOX', 'BSE_INDEX|SENSEX', '1' FROM market_instruments WHERE symbol = 'SENSEX' AND exchange = 'BSE'
ON CONFLICT (provider, provider_instrument_key) DO NOTHING;

INSERT INTO provider_instrument_mappings (instrument_id, provider, provider_instrument_key, exchange_token)
SELECT id, 'UPSTOX', 'NSE_INDEX|India VIX', '26' FROM market_instruments WHERE symbol = 'INDIA VIX' AND exchange = 'NSE'
ON CONFLICT (provider, provider_instrument_key) DO NOTHING;

INSERT INTO provider_instrument_mappings (instrument_id, provider, provider_instrument_key, exchange_token)
SELECT id, 'UPSTOX', 'NSE_EQ|INE467B01029', '11536' FROM market_instruments WHERE symbol = 'TCS' AND exchange = 'NSE'
ON CONFLICT (provider, provider_instrument_key) DO NOTHING;

INSERT INTO provider_instrument_mappings (instrument_id, provider, provider_instrument_key, exchange_token)
SELECT id, 'UPSTOX', 'NSE_EQ|INE009A01021', '1594' FROM market_instruments WHERE symbol = 'INFY' AND exchange = 'NSE'
ON CONFLICT (provider, provider_instrument_key) DO NOTHING;

INSERT INTO provider_instrument_mappings (instrument_id, provider, provider_instrument_key, exchange_token)
SELECT id, 'UPSTOX', 'NSE_EQ|INE002A01018', '2885' FROM market_instruments WHERE symbol = 'RELIANCE' AND exchange = 'NSE'
ON CONFLICT (provider, provider_instrument_key) DO NOTHING;

-- 4. Data Sources Registry
INSERT INTO data_sources (provider, dataset, source_url, terms_url, status)
VALUES
('UPSTOX', 'INSTRUMENT_MASTER', 'https://assets.upstox.com/market-quote/instruments/exchange/complete.json.gz', 'https://upstox.com/terms-of-use/', 'ACTIVE'),
('UPSTOX', 'HISTORICAL_CANDLES_V3', 'https://api.upstox.com/v3/historical-candle', 'https://upstox.com/developer/api-documentation/', 'ACTIVE'),
('UPSTOX', 'MARKET_DATA_FEED_WS', 'wss://api.upstox.com/v3/feed/market-data-feed', 'https://upstox.com/developer/api-documentation/v3/get-market-data-feed/', 'ACTIVE'),
('NSE', 'UDIFF_BHAVCOPY', 'https://www.nseindia.com/all-reports', 'https://www.nseindia.com/terms-of-use', 'ACTIVE'),
('BSE', 'EQUITY_BHAVCOPY', 'https://www.bseindia.com/markets/MarketInfo/BhavCopy.aspx', 'https://www.bseindia.com/terms.html', 'ACTIVE'),
('SEBI', 'ACADEMIC_RESEARCH_DATA', 'https://www.sebi.gov.in/sebi_data/attachdocs/dec-2024/1734693561713.pdf', 'https://www.sebi.gov.in', 'PENDING_APPROVAL')
ON CONFLICT DO NOTHING;

-- 5. Data Entitlements (Licensing, Constraints & SEBI Compliance Rules)
INSERT INTO data_entitlements (
    provider, dataset, permitted_purpose, internal_storage_allowed, private_display_allowed,
    educational_display_allowed, public_display_allowed, redistribution_allowed, required_delay_seconds, agreement_reference
)
VALUES
('UPSTOX', 'MARKET_DATA_FEED_WS', 'PRIVATE_DEV', TRUE, TRUE, FALSE, FALSE, FALSE, 0, 'Upstox Developer Terms — Private Development & Analytics API Token'),
('UPSTOX', 'HISTORICAL_CANDLES_V3', 'ACADEMIC_RESEARCH', TRUE, TRUE, TRUE, FALSE, FALSE, 0, 'Upstox Developer Terms — Academic Research and Backtesting'),
('NSE', 'UDIFF_BHAVCOPY', 'ACADEMIC_RESEARCH', TRUE, TRUE, TRUE, FALSE, FALSE, 0, 'NSE Public Reports — Non-commercial academic research and end-of-day study'),
('BSE', 'EQUITY_BHAVCOPY', 'ACADEMIC_RESEARCH', TRUE, TRUE, TRUE, FALSE, FALSE, 0, 'BSE Public Reports — Non-commercial academic research and end-of-day study'),
('SEBI', 'ACADEMIC_RESEARCH_DATA', 'ACADEMIC_RESEARCH', TRUE, TRUE, TRUE, FALSE, FALSE, 0, 'SEBI Circular SEBI/HO/DEPA-II/DEPA-II_SRG/P/CIR/2024/178 (2GB/year approved limit)'),
('MARKET_DATA_GENERAL', 'EDUCATIONAL_DISPLAY', 'EDUCATIONAL_DEMO', TRUE, TRUE, TRUE, FALSE, FALSE, 2592000, 'SEBI Circular May 8, 2026 — 30-Day Lag Framework for Public Educational Awareness')
ON CONFLICT (provider, dataset, permitted_purpose) DO NOTHING;

-- 6. Sample Corporate Actions
INSERT INTO corporate_actions (company_id, action_type, announcement_date, ex_date, record_date, value, ratio, source_reference)
VALUES
((SELECT id FROM companies WHERE symbol = 'TCS'), 'DIVIDEND', '2024-04-12', '2024-05-16', '2024-05-16', 28.00, NULL, 'TCS Board Outcome Q4 FY24 — Final Dividend Rs 28/share'),
((SELECT id FROM companies WHERE symbol = 'INFY'), 'DIVIDEND', '2024-04-18', '2024-05-31', '2024-06-01', 20.00, NULL, 'Infosys Board Outcome Q4 FY24 — Final Dividend Rs 20/share'),
((SELECT id FROM companies WHERE symbol = 'RELIANCE'), 'BONUS', '2024-09-05', '2024-10-28', '2024-10-28', NULL, '1:1', 'Reliance Industries Board Approval — 1:1 Bonus Issue of Equity Shares')
ON CONFLICT DO NOTHING;

-- FinTrace Market Data Acquisition Schema
-- Engine: E2 (DBMS Engine)
-- Migration: 002_market_data_schema.sql
-- Subsystem: Unified Indian Financial Market Data Module

-- 1. Market Instruments (NSE, BSE, Equities, Indices)
CREATE TABLE IF NOT EXISTS market_instruments (
    id SERIAL PRIMARY KEY,
    company_id INTEGER REFERENCES companies(id) ON DELETE SET NULL,
    exchange VARCHAR(10) NOT NULL CHECK (exchange IN ('NSE', 'BSE', 'MCX')),
    segment VARCHAR(20) NOT NULL DEFAULT 'EQ', -- 'EQ', 'INDEX', 'FO', 'COMMODITY'
    symbol VARCHAR(50) NOT NULL,
    trading_symbol VARCHAR(50) NOT NULL,
    instrument_name VARCHAR(255) NOT NULL,
    instrument_type VARCHAR(20) NOT NULL DEFAULT 'EQUITY', -- 'EQUITY', 'INDEX', 'ETF', 'DEBENTURE'
    isin VARCHAR(12),
    lot_size INTEGER DEFAULT 1,
    tick_size NUMERIC(8, 4) DEFAULT 0.05,
    provider_status VARCHAR(20) DEFAULT 'ACTIVE' CHECK (provider_status IN ('ACTIVE', 'SUSPENDED', 'DELISTED', 'UNMAPPED')),
    active BOOLEAN DEFAULT TRUE,
    valid_from DATE,
    valid_to DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_market_instruments_ex_sym_seg UNIQUE (exchange, symbol, segment)
);

CREATE INDEX IF NOT EXISTS idx_market_instruments_isin ON market_instruments(isin);
CREATE INDEX IF NOT EXISTS idx_market_instruments_symbol ON market_instruments(symbol);
CREATE INDEX IF NOT EXISTS idx_market_instruments_exchange ON market_instruments(exchange);
CREATE INDEX IF NOT EXISTS idx_market_instruments_company ON market_instruments(company_id);

-- 2. Provider Instrument Mappings (Translates internal instrument IDs to Upstox, NSE, BSE keys)
CREATE TABLE IF NOT EXISTS provider_instrument_mappings (
    id SERIAL PRIMARY KEY,
    instrument_id INTEGER NOT NULL REFERENCES market_instruments(id) ON DELETE CASCADE,
    provider VARCHAR(50) NOT NULL, -- 'UPSTOX', 'NSE', 'BSE', 'TEJHQ', 'SEBI_ACADEMIC'
    provider_instrument_key VARCHAR(100) NOT NULL, -- e.g. 'NSE_EQ|INE155A01022', 'NSE_INDEX|Nifty 50'
    exchange_token VARCHAR(50),
    last_synced_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_provider_mapping UNIQUE (provider, provider_instrument_key)
);

CREATE INDEX IF NOT EXISTS idx_provider_mappings_inst ON provider_instrument_mappings(instrument_id);
CREATE INDEX IF NOT EXISTS idx_provider_mappings_key ON provider_instrument_mappings(provider, provider_instrument_key);

-- 3. Market Bars (Historical OHLCV Candle Store)
CREATE TABLE IF NOT EXISTS market_bars (
    id BIGSERIAL PRIMARY KEY,
    instrument_id INTEGER NOT NULL REFERENCES market_instruments(id) ON DELETE CASCADE,
    provider VARCHAR(50) NOT NULL,
    timeframe VARCHAR(20) NOT NULL DEFAULT '1d', -- '1d', '1w', '1m', '1min', '5min', '15min', '60min'
    bar_timestamp TIMESTAMP WITH TIME ZONE NOT NULL,
    open_price NUMERIC(16, 4) NOT NULL,
    high_price NUMERIC(16, 4) NOT NULL,
    low_price NUMERIC(16, 4) NOT NULL,
    close_price NUMERIC(16, 4) NOT NULL,
    volume BIGINT DEFAULT 0,
    turnover NUMERIC(20, 4),
    is_adjusted BOOLEAN DEFAULT FALSE,
    source_timestamp TIMESTAMP WITH TIME ZONE,
    ingested_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_market_bars_inst_tf_ts_prov UNIQUE (instrument_id, timeframe, bar_timestamp, provider)
);

CREATE INDEX IF NOT EXISTS idx_market_bars_inst_ts ON market_bars(instrument_id, bar_timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_market_bars_timeframe ON market_bars(timeframe);

-- 4. Corporate Filings (Statutory Filings, Disclosures & Statements metadata)
CREATE TABLE IF NOT EXISTS corporate_filings (
    id SERIAL PRIMARY KEY,
    company_id INTEGER NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    exchange VARCHAR(10) NOT NULL, -- 'NSE', 'BSE', 'SEBI'
    document_title VARCHAR(255) NOT NULL,
    filing_type VARCHAR(50) NOT NULL, -- 'FINANCIAL_RESULTS', 'ANNUAL_REPORT', 'DISCLOSURE_REG30', 'SHAREHOLDING_PATTERN'
    financial_year VARCHAR(10) NOT NULL, -- 'FY24', 'FY23'
    quarter VARCHAR(5), -- 'Q1', 'Q2', 'Q3', 'Q4'
    filing_date DATE NOT NULL,
    source_url TEXT,
    document_sha256 CHAR(64) NOT NULL,
    storage_reference TEXT,
    existing_document_id INTEGER REFERENCES filings(id) ON DELETE SET NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_corp_filings_company ON corporate_filings(company_id, filing_date DESC);
CREATE INDEX IF NOT EXISTS idx_corp_filings_type ON corporate_filings(filing_type);

-- 5. Financial Facts (Audited and Reported Metric Store)
CREATE TABLE IF NOT EXISTS financial_facts (
    id SERIAL PRIMARY KEY,
    company_id INTEGER NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    filing_id INTEGER REFERENCES filings(id) ON DELETE SET NULL,
    metric_code VARCHAR(100) NOT NULL, -- 'REVENUE', 'EBITDA', 'NET_PROFIT', 'EPS', 'NET_DEBT'
    period_start DATE,
    period_end DATE NOT NULL,
    value NUMERIC(20, 4) NOT NULL,
    currency VARCHAR(10) DEFAULT 'INR',
    unit VARCHAR(20) DEFAULT 'CRORES', -- 'CRORES', 'LAKHS', 'PERCENT', 'RATIO'
    data_type VARCHAR(50) DEFAULT 'REPORTED' CHECK (data_type IN ('REPORTED', 'CALCULATED', 'AUDITED')),
    source_reference TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_financial_facts UNIQUE (company_id, metric_code, period_end, data_type)
);

CREATE INDEX IF NOT EXISTS idx_fin_facts_company_metric ON financial_facts(company_id, metric_code);

-- 6. Corporate Actions (Dividends, Splits, Bonus, Rights, Board Meetings)
CREATE TABLE IF NOT EXISTS corporate_actions (
    id SERIAL PRIMARY KEY,
    company_id INTEGER NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    instrument_id INTEGER REFERENCES market_instruments(id) ON DELETE SET NULL,
    action_type VARCHAR(50) NOT NULL, -- 'DIVIDEND', 'SPLIT', 'BONUS', 'RIGHTS', 'BUYBACK', 'BOARD_MEETING'
    announcement_date DATE,
    ex_date DATE,
    record_date DATE,
    value NUMERIC(16, 4),
    ratio VARCHAR(20),
    source_reference TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_corp_actions_company ON corporate_actions(company_id, ex_date DESC);

-- 7. Data Sources (Registry of External Providers and Endpoints)
CREATE TABLE IF NOT EXISTS data_sources (
    id SERIAL PRIMARY KEY,
    provider VARCHAR(50) NOT NULL,
    dataset VARCHAR(100) NOT NULL,
    source_url TEXT NOT NULL,
    terms_url TEXT,
    last_reviewed_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    status VARCHAR(50) DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'PENDING_APPROVAL', 'DEPRECATED', 'RESTRICTED')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 8. Data Entitlements (Licensing, Permissions, and Latency Rules)
CREATE TABLE IF NOT EXISTS data_entitlements (
    id SERIAL PRIMARY KEY,
    provider VARCHAR(50) NOT NULL,
    dataset VARCHAR(100) NOT NULL,
    permitted_purpose VARCHAR(100) NOT NULL, -- 'ACADEMIC_RESEARCH', 'PRIVATE_DEV', 'EDUCATIONAL_DEMO', 'COMMERCIAL'
    internal_storage_allowed BOOLEAN DEFAULT TRUE,
    private_display_allowed BOOLEAN DEFAULT TRUE,
    educational_display_allowed BOOLEAN DEFAULT FALSE,
    public_display_allowed BOOLEAN DEFAULT FALSE,
    redistribution_allowed BOOLEAN DEFAULT FALSE,
    required_delay_seconds INTEGER DEFAULT 0, -- e.g. 2592000 for SEBI 30-day educational lag
    agreement_reference TEXT,
    valid_from TIMESTAMP WITH TIME ZONE,
    valid_until TIMESTAMP WITH TIME ZONE,
    reviewed_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_data_entitlements UNIQUE (provider, dataset, permitted_purpose)
);

-- 9. Ingestion Jobs (Audit trail for data ingestion runs)
CREATE TABLE IF NOT EXISTS ingestion_jobs (
    id SERIAL PRIMARY KEY,
    job_type VARCHAR(50) NOT NULL, -- 'INSTRUMENT_SYNC', 'HISTORICAL_BACKFILL', 'BHAVCOPY_IMPORT', 'LIVE_FEED'
    provider VARCHAR(50) NOT NULL,
    dataset VARCHAR(100) NOT NULL,
    status VARCHAR(30) DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'RUNNING', 'COMPLETED', 'FAILED', 'PARTIAL')),
    started_at TIMESTAMP WITH TIME ZONE,
    completed_at TIMESTAMP WITH TIME ZONE,
    fetched_records INTEGER DEFAULT 0,
    inserted_records INTEGER DEFAULT 0,
    rejected_records INTEGER DEFAULT 0,
    error_message TEXT,
    checksum VARCHAR(64),
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_ingestion_jobs_status ON ingestion_jobs(status);
CREATE INDEX IF NOT EXISTS idx_ingestion_jobs_prov_ds ON ingestion_jobs(provider, dataset);

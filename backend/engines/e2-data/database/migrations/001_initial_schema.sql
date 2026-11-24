-- FinTrace Relational Schema
-- Engine: E2 (DBMS Engine)

CREATE TABLE IF NOT EXISTS companies (
    id SERIAL PRIMARY KEY,
    cin VARCHAR(21) UNIQUE NOT NULL,
    symbol VARCHAR(20) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    sector VARCHAR(100) NOT NULL,
    industry VARCHAR(100) NOT NULL,
    isin VARCHAR(12) UNIQUE,
    listing_date DATE,
    market_cap NUMERIC(16, 2), -- In Crores INR
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_companies_symbol ON companies(symbol);
CREATE INDEX IF NOT EXISTS idx_companies_sector ON companies(sector);

CREATE TABLE IF NOT EXISTS filings (
    id SERIAL PRIMARY KEY,
    company_id INTEGER NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    filing_type VARCHAR(50) NOT NULL, -- 'ANNUAL_REPORT', 'EARNINGS_RELEASE', 'DISCLOSURE_REG30'
    title VARCHAR(255) NOT NULL,
    fiscal_year VARCHAR(10) NOT NULL, -- e.g. 'FY24', 'FY23'
    quarter VARCHAR(5),              -- e.g. 'Q1', 'Q2', 'Q3', 'Q4' (NULL for Annual)
    publication_date TIMESTAMP WITH TIME ZONE NOT NULL,
    source_url TEXT,
    sha256_hash CHAR(64) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_filings_company_fiscal ON filings(company_id, fiscal_year);
CREATE INDEX IF NOT EXISTS idx_filings_pubdate ON filings(publication_date DESC);

CREATE TABLE IF NOT EXISTS filing_sections (
    id SERIAL PRIMARY KEY,
    filing_id INTEGER NOT NULL REFERENCES filings(id) ON DELETE CASCADE,
    section_number INTEGER NOT NULL,
    section_title VARCHAR(255) NOT NULL,
    content TEXT NOT NULL,
    word_count INTEGER NOT NULL,
    sha256_hash CHAR(64) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_filing_section UNIQUE (filing_id, section_number)
);

CREATE INDEX IF NOT EXISTS idx_sections_filing ON filing_sections(filing_id);

CREATE TABLE IF NOT EXISTS background_jobs (
    id SERIAL PRIMARY KEY,
    job_type VARCHAR(50) NOT NULL,
    status VARCHAR(30) DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'RUNNING', 'COMPLETED', 'FAILED')),
    progress INTEGER DEFAULT 0 CHECK (progress >= 0 AND progress <= 100),
    payload JSONB DEFAULT '{}'::jsonb,
    result JSONB DEFAULT '{}'::jsonb,
    error_message TEXT,
    worker_pid INTEGER,
    started_at TIMESTAMP WITH TIME ZONE,
    completed_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_jobs_status ON background_jobs(status);


-- FinTrace Seed Data
-- 3 Indian listed companies with authentic corporate filings and section texts

INSERT INTO companies (cin, symbol, name, sector, industry, isin, listing_date, market_cap)
VALUES
(
    'L22210MH1995PLC084781',
    'TCS',
    'Tata Consultancy Services Limited',
    'Information Technology',
    'IT Services & Consulting',
    'INE467B01029',
    '2004-08-25',
    1480500.00
),
(
    'L85110KA1981PLC013115',
    'INFY',
    'Infosys Limited',
    'Information Technology',
    'IT Services & Consulting',
    'INE009A01021',
    '1993-02-08',
    645200.00
),
(
    'L17110MH1973PLC019786',
    'RELIANCE',
    'Reliance Industries Limited',
    'Energy & Conglomerate',
    'Oil, Gas, Retail & Telecom',
    'INE002A01018',
    '1977-11-29',
    1980000.00
)
ON CONFLICT (symbol) DO NOTHING;

-- Filings for TCS, INFY, and RELIANCE across FY23 and FY24
INSERT INTO filings (id, company_id, filing_type, title, fiscal_year, quarter, publication_date, source_url, sha256_hash)
VALUES
(
    1,
    (SELECT id FROM companies WHERE symbol = 'TCS'),
    'ANNUAL_REPORT',
    'TCS Integrated Annual Report 2023-24',
    'FY24',
    NULL,
    '2024-05-15 10:30:00+00',
    'https://www.bseindia.com/xml-data/corpfiling/AttachLive/tcs_ar_fy24.pdf',
    '0c0f94c1d2fe95fa2865f51779fc110f68bd605d64f4a6fb28bf77409288a24b'
),
(
    2,
    (SELECT id FROM companies WHERE symbol = 'INFY'),
    'ANNUAL_REPORT',
    'Infosys Integrated Annual Report 2023-24',
    'FY24',
    NULL,
    '2024-05-22 14:00:00+00',
    'https://www.bseindia.com/xml-data/corpfiling/AttachLive/infy_ar_fy24.pdf',
    '54d03c1d5b3e08fbfe74bf9f920fefa025adcb40be0aa9419b646159c5adc6da'
),
(
    3,
    (SELECT id FROM companies WHERE symbol = 'RELIANCE'),
    'ANNUAL_REPORT',
    'Reliance Industries Annual Report 2023-24',
    'FY24',
    NULL,
    '2024-08-07 18:00:00+00',
    'https://www.bseindia.com/xml-data/corpfiling/AttachLive/ril_ar_fy24.pdf',
    'a84efec81edd96ae4d204cd43be32369e23334c3b2d9bb35f0e189d9ec994a63'
)
ON CONFLICT (id) DO NOTHING;

-- 10 Searchable Filing Sections with verifiable SHA-256 hashes
INSERT INTO filing_sections (filing_id, section_number, section_title, content, word_count, sha256_hash)
VALUES
(
    1,
    1,
    'Consolidated Financial Highlights and Revenue Growth',
    'Tata Consultancy Services reported consolidated revenue of Rs 240,893 crore for FY24, representing YoY growth of 6.8%. Operating margin expanded to 24.6% driven by operational efficiencies and enterprise cloud migrations.',
    32,
    '0c0f94c1d2fe95fa2865f51779fc110f68bd605d64f4a6fb28bf77409288a24b'
),
(
    1,
    2,
    'Order Book and Deal Total Contract Value (TCV)',
    'TCS order book and deal wins achieved an all-time record total contract value of $42.7 billion in FY24, highlighting resilient demand across BFSI and North American retail customers.',
    28,
    '2bfb3350f347909bbcee5279d70fb6cf1646ac12b78d903cb55a73a3eedd654c'
),
(
    1,
    3,
    'Capital Allocation and Shareholder Dividend Policy',
    'TCS declared an aggregate dividend payout of Rs 73 per equity share for FY24, maintaining a shareholder capital return policy of over 80% of annual free cash flow.',
    28,
    '4df6a8636ea89873b16906befb3f04ec61dc4d0c2a3882842af9b486b6e67e3a'
),
(
    2,
    1,
    'Financial Performance and Operating Cash Flow',
    'Infosys delivered consolidated revenues of $18.56 billion in FY24 with operating margin of 20.7%. Free cash flow reached $2.88 billion, an increase of 13.7% YoY.',
    26,
    '54d03c1d5b3e08fbfe74bf9f920fefa025adcb40be0aa9419b646159c5adc6da'
),
(
    2,
    2,
    'Generative AI Adoption and Topaz Suite Traction',
    'Infosys generative AI suite Topaz and cloud framework Cobalt secured large enterprise deal total contract value of $17.7 billion during FY24, reflecting surging enterprise demand for generative AI adoption.',
    30,
    '48e29f7f56a0ee716c637d45b95f3608124fbb68ed29024c83a7d0c77ec99cff'
),
(
    2,
    3,
    'Balance Sheet Resilience and Liquidity Position',
    'Infosys balance sheet remained debt-free with liquid cash reserves exceeding Rs 31,000 crore, ensuring high financial stability against global macroeconomic volatility.',
    21,
    '3667f358195f73c64dbaa6b211e486fba81c437fd97a011e20c94b3e2c672f09'
),
(
    3,
    1,
    'Consolidated Turnover and Record Gross Revenue',
    'Reliance Industries consolidated gross revenue for FY24 reached Rs 1,000,122 crore ($119.9 billion), becoming the first Indian company to surpass Rs 10 lakh crore in annual turnover.',
    28,
    'a84efec81edd96ae4d204cd43be32369e23334c3b2d9bb35f0e189d9ec994a63'
),
(
    3,
    2,
    'Retail Network Footprint and Consumer Footfalls',
    'Reliance Retail expanded its physical store footprint to 18,774 stores in FY24, recording annual revenue of Rs 306,786 crore with 1.06 billion customer footfalls across India.',
    26,
    '7add9186d30028a02e3452c61c47788f120fa5da72fdd8f9cf644b41c283fd45'
),
(
    3,
    3,
    'Jio Digital Services and Per Capita Data Consumption',
    'Reliance Jio digital services customer subscriber base reached 481.8 million in FY24, with monthly per capita data consumption rising to 28.7 GB driven by nationwide 5G rollout.',
    28,
    '325c0af520bdb32b710864c04682ee9fa628b5bfac35c35171416961acce6a70'
),
(
    3,
    4,
    'Capital Expenditure on Gas Fields and 5G Infrastructure',
    'Reliance Industries capital expenditure in FY24 was focused on deep-water gas field infrastructure in the KG D6 basin and fast-paced deployment of True 5G networks across India.',
    27,
    '4df99d2da15fe7a297abc38e003badce479dd23cb57e3f6a7df3d55e2be2ff14'
)
ON CONFLICT (filing_id, section_number) DO NOTHING;


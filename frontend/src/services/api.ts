import { Company, SearchResultItem, WatchlistItem, SavedResearchItem } from '../types';

export const ALL_REPORTING_PERIODS = [
  'ALL',
  'Q2 FY25',
  'Q1 FY25',
  'Q4 FY24',
  'Q3 FY24',
  'Q2 FY24',
  'Q1 FY24',
  'Q4 FY23',
  'Q3 FY23',
  'Q2 FY23',
  'Q1 FY23',
  'Q4 FY22',
  'Q3 FY22',
  'Q2 FY22',
  'Q1 FY22',
  'Q4 FY21',
  'FY2024-25',
  'FY2023-24',
  'FY2022-23',
  'FY2021-22',
  'FY2020-21',
];

export const FALLBACK_COMPANIES: Company[] = [
  // Banking & Financials
  {
    id: 1,
    cin: 'L65920MH1994PLC080618',
    symbol: 'HDFCBANK',
    name: 'HDFC Bank Limited',
    sector: 'Financial Services',
    industry: 'Private Banks',
    isin: 'INE040A01034',
    listing_date: '1995-05-19',
    filingCount: 8,
  },
  {
    id: 2,
    cin: 'L65190GJ1994PLC021012',
    symbol: 'ICICIBANK',
    name: 'ICICI Bank Limited',
    sector: 'Financial Services',
    industry: 'Private Banks',
    isin: 'INE090A01021',
    listing_date: '1997-09-17',
    filingCount: 7,
  },
  {
    id: 3,
    cin: 'L65190MH1955GOI009774',
    symbol: 'SBIN',
    name: 'State Bank of India',
    sector: 'Financial Services',
    industry: 'Public Banks',
    isin: 'INE062A01020',
    listing_date: '1995-03-01',
    filingCount: 9,
  },
  {
    id: 4,
    cin: 'L65110MH1985PLC038137',
    symbol: 'KOTAKBANK',
    name: 'Kotak Mahindra Bank Limited',
    sector: 'Financial Services',
    industry: 'Private Banks',
    isin: 'INE237A01028',
    listing_date: '1992-04-08',
    filingCount: 6,
  },
  {
    id: 5,
    cin: 'L65110GJ1993PLC020769',
    symbol: 'AXISBANK',
    name: 'Axis Bank Limited',
    sector: 'Financial Services',
    industry: 'Private Banks',
    isin: 'INE238A01034',
    listing_date: '1998-11-16',
    filingCount: 6,
  },
  {
    id: 6,
    cin: 'L65910MH1987PLC042961',
    symbol: 'BAJFINANCE',
    name: 'Bajaj Finance Limited',
    sector: 'Financial Services',
    industry: 'Non-Banking Financials',
    isin: 'INE296A01024',
    listing_date: '1994-07-05',
    filingCount: 7,
  },
  {
    id: 7,
    cin: 'L65923PN2007PLC130075',
    symbol: 'BAJAJFINSV',
    name: 'Bajaj Finserv Limited',
    sector: 'Financial Services',
    industry: 'Financial Holding',
    isin: 'INE918I01026',
    listing_date: '2008-05-26',
    filingCount: 5,
  },
  // Technology & IT Services
  {
    id: 8,
    cin: 'L22210MH1995PLC084781',
    symbol: 'TCS',
    name: 'Tata Consultancy Services Limited',
    sector: 'Technology',
    industry: 'Information Technology Services',
    isin: 'INE467B01029',
    listing_date: '2004-08-25',
    filingCount: 12,
  },
  {
    id: 9,
    cin: 'L85110KA1981PLC013115',
    symbol: 'INFY',
    name: 'Infosys Limited',
    sector: 'Technology',
    industry: 'Information Technology Services',
    isin: 'INE009A01021',
    listing_date: '1993-06-14',
    filingCount: 11,
  },
  {
    id: 10,
    cin: 'L74140DL1991PLC046369',
    symbol: 'HCLTECH',
    name: 'HCL Technologies Limited',
    sector: 'Technology',
    industry: 'Information Technology Services',
    isin: 'INE860A01027',
    listing_date: '2000-01-12',
    filingCount: 8,
  },
  {
    id: 11,
    cin: 'L32102KA1945PLC020800',
    symbol: 'WIPRO',
    name: 'Wipro Limited',
    sector: 'Technology',
    industry: 'Information Technology Services',
    isin: 'INE075A01022',
    listing_date: '1995-11-08',
    filingCount: 8,
  },
  {
    id: 12,
    cin: 'L64200MH1986PLC041370',
    symbol: 'TECHM',
    name: 'Tech Mahindra Limited',
    sector: 'Technology',
    industry: 'Information Technology Services',
    isin: 'INE669C01036',
    listing_date: '2006-08-28',
    filingCount: 6,
  },
  {
    id: 13,
    cin: 'L72900MH1996PLC104693',
    symbol: 'LTIM',
    name: 'LTIMindtree Limited',
    sector: 'Technology',
    industry: 'Information Technology Services',
    isin: 'INE214T01019',
    listing_date: '2016-07-21',
    filingCount: 6,
  },
  // Energy, Oil & Gas, Utilities
  {
    id: 14,
    cin: 'L17110MH1973PLC019786',
    symbol: 'RELIANCE',
    name: 'Reliance Industries Limited',
    sector: 'Energy',
    industry: 'Oil & Gas Refining & Marketing',
    isin: 'INE002A01018',
    listing_date: '1977-11-29',
    filingCount: 14,
  },
  {
    id: 15,
    cin: 'L74899DL1993GOI054155',
    symbol: 'ONGC',
    name: 'Oil and Natural Gas Corporation Limited',
    sector: 'Energy',
    industry: 'Oil & Gas Exploration',
    isin: 'INE213A01029',
    listing_date: '1995-07-19',
    filingCount: 7,
  },
  {
    id: 16,
    cin: 'L40101DL1975GOI007966',
    symbol: 'NTPC',
    name: 'NTPC Limited',
    sector: 'Utilities',
    industry: 'Thermal Power Generation',
    isin: 'INE733E01010',
    listing_date: '2004-11-05',
    filingCount: 7,
  },
  {
    id: 17,
    cin: 'L40101DL1989GOI038121',
    symbol: 'POWERGRID',
    name: 'Power Grid Corporation of India',
    sector: 'Utilities',
    industry: 'Power Transmission',
    isin: 'INE752E01010',
    listing_date: '2007-10-05',
    filingCount: 6,
  },
  {
    id: 18,
    cin: 'L23220MH1952GOI008931',
    symbol: 'BPCL',
    name: 'Bharat Petroleum Corporation Limited',
    sector: 'Energy',
    industry: 'Oil Refining & Marketing',
    isin: 'INE029A01011',
    listing_date: '1992-09-15',
    filingCount: 5,
  },
  {
    id: 19,
    cin: 'L23109WB1973GOI028844',
    symbol: 'COALINDIA',
    name: 'Coal India Limited',
    sector: 'Energy',
    industry: 'Coal Mining',
    isin: 'INE522F01014',
    listing_date: '2010-11-04',
    filingCount: 6,
  },
  // Automotive & Mobility
  {
    id: 20,
    cin: 'L28920MH1945PLC004520',
    symbol: 'TATAMOTORS',
    name: 'Tata Motors Limited',
    sector: 'Consumer Cyclical',
    industry: 'Auto Manufacturers',
    isin: 'INE155A01022',
    listing_date: '1945-09-01',
    filingCount: 10,
  },
  {
    id: 21,
    cin: 'L34103DL1981PLC011375',
    symbol: 'MARUTI',
    name: 'Maruti Suzuki India Limited',
    sector: 'Consumer Cyclical',
    industry: 'Passenger Vehicles',
    isin: 'INE585B01010',
    listing_date: '2003-07-09',
    filingCount: 8,
  },
  {
    id: 22,
    cin: 'L65990MH1945PLC004558',
    symbol: 'M&M',
    name: 'Mahindra & Mahindra Limited',
    sector: 'Consumer Cyclical',
    industry: 'Auto Manufacturers & Farm Equipment',
    isin: 'INE101A01026',
    listing_date: '1956-01-03',
    filingCount: 8,
  },
  {
    id: 23,
    cin: 'L65993PN2007PLC130076',
    symbol: 'BAJAJ-AUTO',
    name: 'Bajaj Auto Limited',
    sector: 'Consumer Cyclical',
    industry: '2 & 3 Wheelers',
    isin: 'INE917I01012',
    listing_date: '2008-05-26',
    filingCount: 6,
  },
  {
    id: 24,
    cin: 'L35911DL1984PLC017354',
    symbol: 'HEROMOTOCO',
    name: 'Hero MotoCorp Limited',
    sector: 'Consumer Cyclical',
    industry: 'Motorcycles & Scooters',
    isin: 'INE158A01026',
    listing_date: '1986-04-16',
    filingCount: 6,
  },
  {
    id: 25,
    cin: 'L34102DL1982PLC129877',
    symbol: 'EICHERMOT',
    name: 'Eicher Motors Limited',
    sector: 'Consumer Cyclical',
    industry: 'Royal Enfield Motorcycles',
    isin: 'INE066A01021',
    listing_date: '1987-03-25',
    filingCount: 6,
  },
  // Consumer Goods, FMCG, Retail
  {
    id: 26,
    cin: 'L15140MH1933PLC002030',
    symbol: 'HINDUNILVR',
    name: 'Hindustan Unilever Limited',
    sector: 'Consumer Defensive',
    industry: 'Household & Personal Products',
    isin: 'INE030A01027',
    listing_date: '1956-11-20',
    filingCount: 10,
  },
  {
    id: 27,
    cin: 'L16005WB1910PLC001985',
    symbol: 'ITC',
    name: 'ITC Limited',
    sector: 'Consumer Defensive',
    industry: 'FMCG, Cigarettes, Hotels',
    isin: 'INE154A01025',
    listing_date: '1954-01-27',
    filingCount: 9,
  },
  {
    id: 28,
    cin: 'L15202DL1959PLC003250',
    symbol: 'NESTLEIND',
    name: 'Nestle India Limited',
    sector: 'Consumer Defensive',
    industry: 'Packaged Foods',
    isin: 'INE239A01024',
    listing_date: '1968-08-06',
    filingCount: 6,
  },
  {
    id: 29,
    cin: 'L15412WB1918PLC002964',
    symbol: 'BRITANNIA',
    name: 'Britannia Industries Limited',
    sector: 'Consumer Defensive',
    industry: 'Bakery & Confectionery',
    isin: 'INE216A01030',
    listing_date: '1978-11-05',
    filingCount: 6,
  },
  {
    id: 30,
    cin: 'L74999TZ1984PLC001456',
    symbol: 'TITAN',
    name: 'Titan Company Limited',
    sector: 'Consumer Cyclical',
    industry: 'Watches & Jewelry (Tanishq)',
    isin: 'INE280A01028',
    listing_date: '1986-09-24',
    filingCount: 7,
  },
  {
    id: 31,
    cin: 'L24220MH1945PLC004598',
    symbol: 'ASIANPAINT',
    name: 'Asian Paints Limited',
    sector: 'Basic Materials',
    industry: 'Paints & Coatings',
    isin: 'INE021A01026',
    listing_date: '1982-06-23',
    filingCount: 7,
  },
  {
    id: 32,
    cin: 'L24240MH1952PLC008951',
    symbol: 'TRENT',
    name: 'Trent Limited',
    sector: 'Consumer Cyclical',
    industry: 'Apparel Retail (Westside & Zudio)',
    isin: 'INE849A01020',
    listing_date: '1998-05-04',
    filingCount: 8,
  },
  // Metals & Mining
  {
    id: 33,
    cin: 'L27100MH1907PLC000260',
    symbol: 'TATASTEEL',
    name: 'Tata Steel Limited',
    sector: 'Basic Materials',
    industry: 'Steel Production',
    isin: 'INE081A01020',
    listing_date: '1956-01-03',
    filingCount: 9,
  },
  {
    id: 34,
    cin: 'L27102MH1994PLC152925',
    symbol: 'JSWSTEEL',
    name: 'JSW Steel Limited',
    sector: 'Basic Materials',
    industry: 'Steel Manufacturing',
    isin: 'INE019A01038',
    listing_date: '1995-03-22',
    filingCount: 8,
  },
  {
    id: 35,
    cin: 'L27020MH1958PLC011238',
    symbol: 'HINDALCO',
    name: 'Hindalco Industries Limited',
    sector: 'Basic Materials',
    industry: 'Aluminium & Copper',
    isin: 'INE038A01020',
    listing_date: '1960-03-15',
    filingCount: 7,
  },
  {
    id: 36,
    cin: 'L13209GA1965PLC000044',
    symbol: 'VEDL',
    name: 'Vedanta Limited',
    sector: 'Basic Materials',
    industry: 'Diversified Metals & Mining',
    isin: 'INE205A01025',
    listing_date: '1988-06-12',
    filingCount: 6,
  },
  // Healthcare & Pharmaceuticals
  {
    id: 37,
    cin: 'L24230GJ1993PLC019944',
    symbol: 'SUNPHARMA',
    name: 'Sun Pharmaceutical Industries Limited',
    sector: 'Healthcare',
    industry: 'Pharmaceuticals & Generics',
    isin: 'INE044A01036',
    listing_date: '1994-11-08',
    filingCount: 8,
  },
  {
    id: 38,
    cin: 'L85195TG1984PLC004507',
    symbol: 'DRREDDY',
    name: "Dr. Reddy's Laboratories Limited",
    sector: 'Healthcare',
    industry: 'Specialty & Generic Pharma',
    isin: 'INE089A01023',
    listing_date: '1986-05-30',
    filingCount: 7,
  },
  {
    id: 39,
    cin: 'L24239MH1935PLC002380',
    symbol: 'CIPLA',
    name: 'Cipla Limited',
    sector: 'Healthcare',
    industry: 'Respiratory & Anti-infectives',
    isin: 'INE059A01026',
    listing_date: '1956-01-03',
    filingCount: 7,
  },
  {
    id: 40,
    cin: 'L85110TN1979PLC008035',
    symbol: 'APOLLOHOSP',
    name: 'Apollo Hospitals Enterprise Limited',
    sector: 'Healthcare',
    industry: 'Hospitals & Pharmacies',
    isin: 'INE437A01024',
    listing_date: '1983-08-10',
    filingCount: 6,
  },
  // Infrastructure, Telecom & Conglomerate
  {
    id: 41,
    cin: 'L74899HR1995PLC095967',
    symbol: 'BHARTIARTL',
    name: 'Bharti Airtel Limited',
    sector: 'Communication Services',
    industry: 'Telecom Carrier & 5G',
    isin: 'INE397D01024',
    listing_date: '2002-02-18',
    filingCount: 10,
  },
  {
    id: 42,
    cin: 'L99999MH1946PLC004768',
    symbol: 'LT',
    name: 'Larsen & Toubro Limited',
    sector: 'Industrials',
    industry: 'Engineering & Construction EPC',
    isin: 'INE018A01030',
    listing_date: '1950-06-23',
    filingCount: 11,
  },
  {
    id: 43,
    cin: 'L51100GJ1993PLC019067',
    symbol: 'ADANIENT',
    name: 'Adani Enterprises Limited',
    sector: 'Industrials',
    industry: 'Conglomerate & Incubator',
    isin: 'INE423A01024',
    listing_date: '1994-11-04',
    filingCount: 7,
  },
  {
    id: 44,
    cin: 'L63090GJ1998PLC034182',
    symbol: 'ADANIPORTS',
    name: 'Adani Ports and Special Economic Zone Limited',
    sector: 'Industrials',
    industry: 'Marine Ports & Logistics',
    isin: 'INE742F01042',
    listing_date: '2007-11-27',
    filingCount: 7,
  },
  // High Growth, Defense & New-Age
  {
    id: 45,
    cin: 'L93030DL2010PLC198141',
    symbol: 'ZOMATO',
    name: 'Zomato Limited',
    sector: 'Consumer Cyclical',
    industry: 'Food Delivery & Blinkit Quick Commerce',
    isin: 'INE758T01015',
    listing_date: '2021-07-23',
    filingCount: 6,
  },
  {
    id: 46,
    cin: 'L65990MH1999PLC248335',
    symbol: 'JIOFIN',
    name: 'Jio Financial Services Limited',
    sector: 'Financial Services',
    industry: 'Fintech & Digital Lending',
    isin: 'INE414G01012',
    listing_date: '2023-08-21',
    filingCount: 5,
  },
  {
    id: 47,
    cin: 'L65910DL1986GOI026363',
    symbol: 'IRFC',
    name: 'Indian Railway Finance Corporation Limited',
    sector: 'Financial Services',
    industry: 'Railway Infrastructure Finance',
    isin: 'INE053F01010',
    listing_date: '2021-01-29',
    filingCount: 5,
  },
  {
    id: 48,
    cin: 'L32309KA1954GOI000787',
    symbol: 'BEL',
    name: 'Bharat Electronics Limited',
    sector: 'Industrials',
    industry: 'Aerospace & Defense Electronics',
    isin: 'INE263A01024',
    listing_date: '1999-12-22',
    filingCount: 6,
  },
  {
    id: 49,
    cin: 'L35301KA1963GOI001622',
    symbol: 'HAL',
    name: 'Hindustan Aeronautics Limited',
    sector: 'Industrials',
    industry: 'Defense Aircraft & Helicopters',
    isin: 'INE066F01012',
    listing_date: '2018-03-28',
    filingCount: 6,
  },
  {
    id: 50,
    cin: 'L67120MH1995PLC086241',
    symbol: 'BSE',
    name: 'BSE Limited',
    sector: 'Financial Services',
    industry: 'Financial Exchanges',
    isin: 'INE118H01025',
    listing_date: '2017-02-03',
    filingCount: 6,
  },
];

export const FALLBACK_RESULTS: SearchResultItem[] = [
  {
    docId: 101,
    companySymbol: 'TATAMOTORS',
    companyName: 'Tata Motors Limited',
    filingTitle: 'Tata Motors Limited Q3 FY24 Performance Review & Financial Statements',
    fiscalYear: 'Q3 FY24',
    publicationDate: '2024-02-02',
    sectionNumber: 2,
    sectionTitle: 'Automotive Net Debt Deleveraging & Free Cash Flow Generation',
    snippet: 'Consolidated automotive net debt reduced by ₹9,500 Cr during the reporting quarter, driven by strong operational free cash flow of £623M in Jaguar Land Rover and commercial vehicle EBIT margin expansion to 8.6%. Total liquidity stood at ₹44,300 Cr.',
    score: 1.94,
    sha256Hash: '9a84f32b1c094e43818e54738520281b9538dc90726194726590284716385910',
  },
  {
    docId: 102,
    companySymbol: 'TCS',
    companyName: 'Tata Consultancy Services Limited',
    filingTitle: 'TCS Q3 FY24 Earnings Announcement & Board Disclosures',
    fiscalYear: 'Q3 FY24',
    publicationDate: '2024-01-11',
    sectionNumber: 4,
    sectionTitle: 'Operating Margin Expansion & Discretionary Cost Optimization',
    snippet: 'Operating margin expanded by 50 bps YoY to 25.0%, reflecting disciplined execution, sub-contractor rationalization, and realization improvements despite macroeconomic softness in discretionary tech programs.',
    score: 1.88,
    sha256Hash: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
  },
  {
    docId: 103,
    companySymbol: 'INFY',
    companyName: 'Infosys Limited',
    filingTitle: 'Infosys Q3 FY24 Form 6-K & SEBI Regulatory Disclosures',
    fiscalYear: 'Q3 FY24',
    publicationDate: '2024-01-11',
    sectionNumber: 3,
    sectionTitle: 'Project Maximus Cost Discipline & Generative AI Topaz Deployment',
    snippet: 'Project Maximus efficiency framework delivered operating margin resilience at 20.5%. Over 100,000 employees trained in Generative AI architectures, embedding Topaz solutions across strategic client engagements.',
    score: 1.76,
    sha256Hash: '7c42b819f03d41a7820194857201948572910394857201948572019485720194',
  },
  {
    docId: 104,
    companySymbol: 'RELIANCE',
    companyName: 'Reliance Industries Limited',
    filingTitle: 'Reliance Industries Integrated Annual Report FY2023-24',
    fiscalYear: 'FY2023-24',
    publicationDate: '2024-04-22',
    sectionNumber: 8,
    sectionTitle: 'Capital Expenditure Discipline & Net Debt to EBITDA Trajectory',
    snippet: 'Consolidated Net Debt to EBITDA sustained at a conservative 0.65x. Operating cash flow across Oil-to-Chemicals and Retail funded accelerated 5G infrastructure rollout without stressing balance sheet liquidity.',
    score: 1.62,
    sha256Hash: 'bb56d22091837461928475620194857201948572019485720194857201948572',
  },
  {
    docId: 105,
    companySymbol: 'TATAMOTORS',
    companyName: 'Tata Motors Limited',
    filingTitle: 'Tata Motors Annual Report FY2023-24 · Form 20-F',
    fiscalYear: 'FY2023-24',
    publicationDate: '2024-06-28',
    sectionNumber: 6,
    sectionTitle: 'Electric Vehicle Penetration & Modular Architecture Investments',
    snippet: 'Passenger vehicle business achieved EV retail penetration of 9.3%, delivering 73,800 electric vehicles. Capital investments centered on pure EV architectures with Gen-3 skateboard platform commercialization scheduled.',
    score: 1.54,
    sha256Hash: '4f21d990b72183a9920194857201948572910394857201948572019485720194',
  },
  {
    docId: 106,
    companySymbol: 'TCS',
    companyName: 'Tata Consultancy Services Limited',
    filingTitle: 'TCS FY2023-24 Integrated Annual Report',
    fiscalYear: 'FY2023-24',
    publicationDate: '2024-04-12',
    sectionNumber: 1,
    sectionTitle: 'Total Contract Value & Multi-Year Strategic Transformation Deal Wins',
    snippet: 'Total Contract Value for the fiscal year stood at an all-time high of $42.7 billion, supported by record quarterly TCV of $13.2 billion in Q4. Free cash flow conversion to net income reached 100.4%.',
    score: 1.48,
    sha256Hash: '11a0c82937401928374620194857201948572019485720194857201948572019',
  },
];

export async function fetchCompanies(): Promise<Company[]> {
  try {
    const res = await fetch('/api/companies');
    if (res.ok) {
      const json = await res.json();
      if (json.data && Array.isArray(json.data) && json.data.length >= 10) {
        return json.data;
      }
    }
  } catch (err) {
    console.warn('API /api/companies unreachable, using fallback dataset:', err);
  }
  return FALLBACK_COMPANIES;
}

export async function executeSearch(
  query: string,
  companySymbol?: string,
  fiscalYear?: string,
  k = 10
): Promise<SearchResultItem[]> {
  try {
    const res = await fetch('/api/search', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        query,
        companySymbol: companySymbol && companySymbol !== 'ALL' ? companySymbol : undefined,
        fiscalYear: fiscalYear && fiscalYear !== 'ALL' ? fiscalYear : undefined,
        k,
      }),
    });

    if (res.ok) {
      const json = await res.json();
      if (json.data && Array.isArray(json.data) && json.data.length > 0) {
        return json.data;
      }
    }
  } catch (err) {
    console.warn('API /api/search unreachable, using fallback search engine:', err);
  }

  // Fallback lexical search matching tokens
  const tokens = query.toLowerCase().split(/\s+/).filter((t) => t.length > 2);
  const results = FALLBACK_RESULTS.filter((item) => {
    const matchCompany = !companySymbol || companySymbol === 'ALL' || item.companySymbol === companySymbol;
    const matchPeriod = !fiscalYear || fiscalYear === 'ALL' || item.fiscalYear.includes(fiscalYear);
    return matchCompany && matchPeriod;
  }).map((item) => {
    let matchCount = 0;
    const text = `${item.sectionTitle} ${item.snippet}`.toLowerCase();
    tokens.forEach((t) => {
      if (text.includes(t)) matchCount++;
    });
    return {
      ...item,
      score: matchCount > 0 ? Number((1.2 + matchCount * 0.4).toFixed(2)) : item.score,
    };
  });

  return results.sort((a, b) => b.score - a.score);
}

export async function searchFilings(params: { query: string; limit?: number }): Promise<{ results: SearchResultItem[] }> {
  const items = await executeSearch(params.query, undefined, undefined, params.limit || 10);
  return { results: items };
}

// Local Storage helpers for Watchlist and Saved Research
const WATCHLIST_KEY = 'fintrace_watchlist_v1';
const SAVED_RESEARCH_KEY = 'fintrace_saved_research_v1';
const RECENT_SEARCHES_KEY = 'fintrace_recent_searches_v1';

export function getWatchlist(): WatchlistItem[] {
  try {
    const data = localStorage.getItem(WATCHLIST_KEY);
    if (data) return JSON.parse(data);
  } catch {}
  return [
    { symbol: 'TATAMOTORS', name: 'Tata Motors Limited', sector: 'Auto Manufacturers', addedAt: '2026-11-20', latestPeriod: 'Q3 FY24' },
    { symbol: 'TCS', name: 'Tata Consultancy Services', sector: 'IT Services', addedAt: '2026-11-21', latestPeriod: 'Q3 FY24' },
  ];
}

export function saveWatchlist(items: WatchlistItem[]): void {
  try {
    localStorage.setItem(WATCHLIST_KEY, JSON.stringify(items));
  } catch {}
}

export function getSavedResearch(): SavedResearchItem[] {
  try {
    const data = localStorage.getItem(SAVED_RESEARCH_KEY);
    if (data) return JSON.parse(data);
  } catch {}
  return [
    {
      id: 'saved-1',
      query: 'Automotive net debt deleveraging and free cash flow',
      title: 'Tata Motors · Q3 FY24 Automotive Deleveraging',
      companySymbol: 'TATAMOTORS',
      savedAt: '2026-11-22',
      snippet: 'Consolidated automotive net debt reduced by ₹9,500 Cr during the reporting quarter.',
      sha256Hash: '9a84f32b1c094e43818e54738520281b9538dc90726194726590284716385910',
    },
  ];
}

export function saveSavedResearch(items: SavedResearchItem[]): void {
  try {
    localStorage.setItem(SAVED_RESEARCH_KEY, JSON.stringify(items));
  } catch {}
}

export function getRecentSearches(): string[] {
  try {
    const data = localStorage.getItem(RECENT_SEARCHES_KEY);
    if (data) return JSON.parse(data);
  } catch {}
  return [
    'operating margins across reporting periods',
    'changes in outstanding debt',
    'generative AI Topaz deployment',
    '5G network capital expenditure',
  ];
}

export function addRecentSearch(query: string): string[] {
  try {
    const list = getRecentSearches().filter((q) => q.toLowerCase() !== query.toLowerCase());
    const updated = [query, ...list].slice(0, 10);
    localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(updated));
    return updated;
  } catch {
    return [query];
  }
}

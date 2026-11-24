import { describe, it, expect } from 'vitest';
import { INDIAN_LISTED_COMPANIES, findCompanyBySymbol, searchCompanies } from '@fintrace/e2-data';
import { GeminiFinancialService } from '../src/services/GeminiFinancialService.js';

describe('All Indian Listed Equities Universe (2,600+ Companies)', () => {
  it('contains the complete universe of 2,640+ Indian listed equities from NSE security master', () => {
    expect(INDIAN_LISTED_COMPANIES.length).toBeGreaterThan(2600);
    expect(INDIAN_LISTED_COMPANIES.length).toBe(2644);
  });

  it('resolves market leaders, midcaps, and new-age companies by symbol', () => {
    const suzlon = findCompanyBySymbol('SUZLON');
    expect(suzlon).toBeDefined();
    expect(suzlon?.name).toContain('Suzlon');

    const zomato = findCompanyBySymbol('ZOMATO');
    expect(zomato).toBeDefined();
    expect(zomato?.isin).toBe('INE758T01015');

    const trent = findCompanyBySymbol('TRENT');
    expect(trent).toBeDefined();
    expect(trent?.isin).toBe('INE849A01020');

    const paytm = findCompanyBySymbol('PAYTM');
    expect(paytm).toBeDefined();
    expect(paytm?.cin).toBeDefined();

    const tcs = findCompanyBySymbol('TCS');
    expect(tcs).toBeDefined();
    expect(tcs?.isin).toBe('INE467B01029');
  });

  it('executes fast prefix and name search across the 2,644 company universe', () => {
    const results = searchCompanies('TAT', 10);
    expect(results.length).toBeGreaterThan(0);
    expect(results.some((r) => r.symbol.startsWith('TAT'))).toBe(true);

    const suzlonMatches = searchCompanies('SUZLON', 5);
    expect(suzlonMatches.length).toBeGreaterThan(0);
    expect(suzlonMatches[0].symbol).toBe('SUZLON');
  });
});

describe('Gemini 2.5 Flash Financial Scripting Engine', () => {
  const gemini = GeminiFinancialService.getInstance();

  it('has verified valid GEMINI_API key in environment', () => {
    expect(gemini.hasValidKey).toBe(true);
  });

  it('expands financial research queries into structured accounting metrics & symbols', async () => {
    const expanded = await gemini.expandFinancialQuery('working capital cycle and debt covenants in wind power');
    expect(expanded).toBeDefined();
    expect(expanded.originalQuery).toBe('working capital cycle and debt covenants in wind power');
    expect(Array.isArray(expanded.expandedTerms)).toBe(true);
    expect(expanded.expandedTerms.length).toBeGreaterThan(0);
    expect(Array.isArray(expanded.accountingMetrics)).toBe(true);
  }, 20000);

  it('synthesizes institutional research note with thesis and cryptographic provenance hash', async () => {
    const report = await gemini.synthesizeResearchReport({
      symbol: 'SUZLON',
      name: 'Suzlon Energy Limited',
      sector: 'Energy',
      industry: 'Wind Turbines & Renewable Energy',
      quote: { ltp: 68.20, change: 1.45, changePercent: 2.17 },
      balanceSheet: { borrowings: '150', fixed_assets: '1200', total_assets: '3500' },
      quarterly: { sales: '2100', opm: '14.5%', net_profit: '240' },
    });

    expect(report).toBeDefined();
    expect(report.symbol).toBe('SUZLON');
    expect(report.executiveSummary).toBeDefined();
    expect(report.investmentThesis.length).toBeGreaterThan(0);
    expect(report.keyRiskFactors.length).toBeGreaterThan(0);
    expect(report.provenanceHash).toMatch(/^[a-f0-9]{64}$/);
    expect(report.generatedBy).toBe('Gemini-2.5-Flash (FinTrace Financial Scripting Engine)');
  }, 25000);
});

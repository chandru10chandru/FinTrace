import { query } from '@fintrace/e2-data';
import {
  CorporateFilingRecord,
  CorporateAction,
  FinancialFact,
} from '../contracts/MarketDataTypes.js';

export class CorporateFilingRepository {
  private static inMemoryCorporateActions: CorporateAction[] = [
    {
      companyId: 1,
      companySymbol: 'TCS',
      actionType: 'DIVIDEND',
      announcementDate: '2024-04-12',
      exDate: '2024-05-16',
      recordDate: '2024-05-16',
      value: 28.00,
      sourceReference: 'TCS Board Outcome Q4 FY24 — Final Dividend Rs 28/share',
    },
    {
      companyId: 2,
      companySymbol: 'INFY',
      actionType: 'DIVIDEND',
      announcementDate: '2024-04-18',
      exDate: '2024-05-31',
      recordDate: '2024-06-01',
      value: 20.00,
      sourceReference: 'Infosys Board Outcome Q4 FY24 — Final Dividend Rs 20/share',
    },
    {
      companyId: 3,
      companySymbol: 'RELIANCE',
      actionType: 'BONUS',
      announcementDate: '2024-09-05',
      exDate: '2024-10-28',
      recordDate: '2024-10-28',
      ratio: '1:1',
      sourceReference: 'Reliance Industries Board Approval — 1:1 Bonus Issue of Equity Shares',
    },
    {
      companyId: 4,
      companySymbol: 'TATAMOTORS',
      actionType: 'DIVIDEND',
      announcementDate: '2024-05-10',
      exDate: '2024-06-11',
      recordDate: '2024-06-11',
      value: 6.00,
      sourceReference: 'Tata Motors Board Outcome — Dividend Rs 6.00/share (Ordinary) and Rs 6.10/share (DVR)',
    },
  ];

  private static inMemoryFinancialFacts: FinancialFact[] = [
    { companyId: 1, metricCode: 'REVENUE', periodEnd: '2024-03-31', value: 240893, currency: 'INR', unit: 'CRORES', dataType: 'AUDITED', sourceReference: 'TCS FY24 Audited Financial Results' },
    { companyId: 1, metricCode: 'NET_PROFIT', periodEnd: '2024-03-31', value: 45908, currency: 'INR', unit: 'CRORES', dataType: 'AUDITED', sourceReference: 'TCS FY24 Audited Financial Results' },
    { companyId: 1, metricCode: 'OPERATING_MARGIN', periodEnd: '2024-03-31', value: 24.6, currency: 'INR', unit: 'PERCENT', dataType: 'AUDITED', sourceReference: 'TCS FY24 Management Commentary' },
    { companyId: 2, metricCode: 'REVENUE', periodEnd: '2024-03-31', value: 153670, currency: 'INR', unit: 'CRORES', dataType: 'AUDITED', sourceReference: 'Infosys FY24 Form 6-K / Audited Statements' },
    { companyId: 2, metricCode: 'NET_PROFIT', periodEnd: '2024-03-31', value: 26233, currency: 'INR', unit: 'CRORES', dataType: 'AUDITED', sourceReference: 'Infosys FY24 Form 6-K' },
    { companyId: 3, metricCode: 'REVENUE', periodEnd: '2024-03-31', value: 1000122, currency: 'INR', unit: 'CRORES', dataType: 'AUDITED', sourceReference: 'Reliance Industries Integrated Annual Report FY24' },
    { companyId: 3, metricCode: 'EBITDA', periodEnd: '2024-03-31', value: 178677, currency: 'INR', unit: 'CRORES', dataType: 'AUDITED', sourceReference: 'Reliance Industries Integrated Annual Report FY24' },
    { companyId: 4, metricCode: 'REVENUE', periodEnd: '2024-03-31', value: 437928, currency: 'INR', unit: 'CRORES', dataType: 'AUDITED', sourceReference: 'Tata Motors Q4 FY24 / Full Year Financials' },
    { companyId: 4, metricCode: 'NET_DEBT', periodEnd: '2024-03-31', value: 9500, currency: 'INR', unit: 'CRORES', dataType: 'AUDITED', sourceReference: 'Tata Motors Automotive Deleveraging Trajectory' },
  ];

  public static async findCorporateActionsByCompanyId(companyId: number): Promise<CorporateAction[]> {
    try {
      const res = await query('SELECT * FROM corporate_actions WHERE company_id = $1 ORDER BY ex_date DESC', [companyId]);
      if (res.rows && res.rows.length > 0) {
        return res.rows.map(r => ({
          id: r.id,
          companyId: r.company_id,
          actionType: r.action_type,
          announcementDate: r.announcement_date,
          exDate: r.ex_date,
          recordDate: r.record_date,
          value: r.value ? parseFloat(r.value) : null,
          ratio: r.ratio,
          sourceReference: r.source_reference,
        }));
      }
    } catch {}

    return this.inMemoryCorporateActions.filter(a => a.companyId === companyId);
  }

  public static async findFinancialFactsByCompanyId(companyId: number): Promise<FinancialFact[]> {
    try {
      const res = await query('SELECT * FROM financial_facts WHERE company_id = $1 ORDER BY period_end DESC', [companyId]);
      if (res.rows && res.rows.length > 0) {
        return res.rows.map(r => ({
          id: r.id,
          companyId: r.company_id,
          filingId: r.filing_id,
          metricCode: r.metric_code,
          periodStart: r.period_start,
          periodEnd: r.period_end,
          value: parseFloat(r.value),
          currency: r.currency,
          unit: r.unit,
          dataType: r.data_type,
          sourceReference: r.source_reference,
        }));
      }
    } catch {}

    return this.inMemoryFinancialFacts.filter(f => f.companyId === companyId);
  }

  public static async findFilingsByCompanyId(companyId: number): Promise<CorporateFilingRecord[]> {
    try {
      // Connects with the existing filings table!
      const res = await query('SELECT * FROM filings WHERE company_id = $1 ORDER BY publication_date DESC', [companyId]);
      if (res.rows && res.rows.length > 0) {
        return res.rows.map(r => ({
          id: r.id,
          companyId: r.company_id,
          exchange: 'NSE',
          documentTitle: r.title,
          filingType: r.filing_type,
          financialYear: r.fiscal_year,
          quarter: r.quarter,
          filingDate: r.publication_date,
          sourceUrl: r.source_url,
          documentSha256: r.sha256_hash,
          storageReference: null,
          existingDocumentId: r.id,
        }));
      }
    } catch {}

    return [];
  }
}

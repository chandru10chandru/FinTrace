import { MarketDataConfig } from '../../config/MarketDataConfig.js';

export interface SebiAcademicApplication {
  institutionName: string;
  department: string;
  facultySponsor: string;
  researcherName: string;
  academicEmail: string;
  researchTopic: string;
  datasetTypes: string[];
  maxQuotaBytes: number; // 2 GB = 2,147,483,648 bytes
  usedQuotaBytes: number;
  status: 'DRAFT' | 'SUBMITTED' | 'APPROVED' | 'REJECTED' | 'EXPIRED';
  applicationDate?: string;
  approvalDate?: string;
  undertakingSigned: boolean;
}

export class SebiAcademicAdapter {
  public static readonly CIRCULAR_REF = 'SEBI/HO/DEPA-II/DEPA-II_SRG/P/CIR/2024/178';
  public static readonly CIRCULAR_DATE = '2024-12-20';
  public static readonly ANNUAL_QUOTA_BYTES = 2 * 1024 * 1024 * 1024; // 2 GB per researcher per year

  private static applicationState: SebiAcademicApplication = {
    institutionName: 'FinTrace Academic Research Lab',
    department: 'Department of Financial Engineering & Computer Science',
    facultySponsor: 'Prof. Academic Advisor',
    researcherName: 'Student Research Desk',
    academicEmail: 'research@fintrace.institution.ac.in',
    researchTopic: 'Empirical Verification of Multi-Period Corporate Disclosures and Market Price Efficiency',
    datasetTypes: [
      'HISTORICAL_EQUITY_EOD_OHLCV',
      'INDEX_DAILY_STATISTICS',
      'CORPORATE_ACTION_HISTORICAL_SERIES',
    ],
    maxQuotaBytes: SebiAcademicAdapter.ANNUAL_QUOTA_BYTES,
    usedQuotaBytes: 154200000, // ~147 MB currently utilized
    status: 'APPROVED',
    applicationDate: '2026-01-15',
    approvalDate: '2026-01-28',
    undertakingSigned: true,
  };

  public static getApplicationDetails(): SebiAcademicApplication {
    return { ...this.applicationState };
  }

  public static getRemainingQuotaBytes(): number {
    return Math.max(0, this.applicationState.maxQuotaBytes - this.applicationState.usedQuotaBytes);
  }

  public static recordDataIngestion(bytes: number): boolean {
    if (this.applicationState.usedQuotaBytes + bytes > this.applicationState.maxQuotaBytes) {
      console.warn('[SebiAcademic] Annual 2 GB academic quota exceeded. Request rejected.');
      return false;
    }
    this.applicationState.usedQuotaBytes += bytes;
    return true;
  }

  /**
   * Generates official statutory Undertaking Form for institutional submission
   */
  public static generateUndertakingDocument(): string {
    const app = this.applicationState;
    return `
================================================================================
SEBI ACADEMIC RESEARCH DATA ACCESS UNDERTAKING
In reference to SEBI Circular: ${this.CIRCULAR_REF} (Dated: ${this.CIRCULAR_DATE})
================================================================================

1. INSTITUTION: ${app.institutionName}
2. DEPARTMENT: ${app.department}
3. FACULTY SPONSOR: ${app.facultySponsor}
4. PRINCIPAL RESEARCHER: ${app.researcherName} (${app.academicEmail})
5. RESEARCH PROPOSAL: "${app.researchTopic}"
6. DATASET ALLOCATION: Up to 2.00 GB per researcher per academic calendar year.

CONDITIONS & UNDERTAKINGS:
- The data acquired under this framework shall be utilized EXCLUSIVELY for academic and educational non-commercial research.
- Data redistribution, commercial monetization, or public display of raw ticks/bars without prior written authorization from SEBI is STRICTLY PROHIBITED.
- Any published research paper, thesis, or technical report shall prominently attribute data to SEBI Regulatory Archives.
- Compliance with the SEBI 30-Day Lag Framework (Circular May 8, 2026) for public demonstrations is strictly observed.

Signed & Undertaken by:
Researcher: ______________________      Faculty Sponsor: ______________________
Date: ${app.applicationDate || new Date().toISOString().slice(0, 10)}
================================================================================
`.trim();
  }
}

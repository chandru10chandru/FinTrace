import { query } from '@fintrace/e2-data';
import { DataEntitlement } from '../contracts/MarketDataTypes.js';

export class EntitlementRepository {
  private static inMemoryEntitlements: DataEntitlement[] = [
    {
      id: 1,
      provider: 'UPSTOX',
      dataset: 'MARKET_DATA_FEED_WS',
      permittedPurpose: 'PRIVATE_DEV',
      internalStorageAllowed: true,
      privateDisplayAllowed: true,
      educationalDisplayAllowed: false,
      publicDisplayAllowed: false,
      redistributionAllowed: false,
      requiredDelaySeconds: 0,
      agreementReference: 'Upstox Developer Terms — Private Development & Analytics API Token',
    },
    {
      id: 2,
      provider: 'UPSTOX',
      dataset: 'HISTORICAL_CANDLES_V3',
      permittedPurpose: 'ACADEMIC_RESEARCH',
      internalStorageAllowed: true,
      privateDisplayAllowed: true,
      educationalDisplayAllowed: true,
      publicDisplayAllowed: false,
      redistributionAllowed: false,
      requiredDelaySeconds: 0,
      agreementReference: 'Upstox Developer Terms — Academic Research and Backtesting',
    },
    {
      id: 3,
      provider: 'NSE',
      dataset: 'UDIFF_BHAVCOPY',
      permittedPurpose: 'ACADEMIC_RESEARCH',
      internalStorageAllowed: true,
      privateDisplayAllowed: true,
      educationalDisplayAllowed: true,
      publicDisplayAllowed: false,
      redistributionAllowed: false,
      requiredDelaySeconds: 0,
      agreementReference: 'NSE Public Reports — Non-commercial academic research and EOD study',
    },
    {
      id: 4,
      provider: 'BSE',
      dataset: 'EQUITY_BHAVCOPY',
      permittedPurpose: 'ACADEMIC_RESEARCH',
      internalStorageAllowed: true,
      privateDisplayAllowed: true,
      educationalDisplayAllowed: true,
      publicDisplayAllowed: false,
      redistributionAllowed: false,
      requiredDelaySeconds: 0,
      agreementReference: 'BSE Public Reports — Non-commercial academic research and EOD study',
    },
    {
      id: 5,
      provider: 'SEBI',
      dataset: 'ACADEMIC_RESEARCH_DATA',
      permittedPurpose: 'ACADEMIC_RESEARCH',
      internalStorageAllowed: true,
      privateDisplayAllowed: true,
      educationalDisplayAllowed: true,
      publicDisplayAllowed: false,
      redistributionAllowed: false,
      requiredDelaySeconds: 0,
      agreementReference: 'SEBI Circular SEBI/HO/DEPA-II/DEPA-II_SRG/P/CIR/2024/178 (2GB/year approved limit)',
    },
    {
      id: 6,
      provider: 'MARKET_DATA_GENERAL',
      dataset: 'EDUCATIONAL_DISPLAY',
      permittedPurpose: 'EDUCATIONAL_DEMO',
      internalStorageAllowed: true,
      privateDisplayAllowed: true,
      educationalDisplayAllowed: true,
      publicDisplayAllowed: false,
      redistributionAllowed: false,
      requiredDelaySeconds: 2592000, // 30-day lag in seconds
      agreementReference: 'SEBI Circular May 8, 2026 — 30-Day Lag Framework for Public Educational Awareness',
    },
  ];

  public static async findAll(): Promise<DataEntitlement[]> {
    try {
      const res = await query('SELECT * FROM data_entitlements ORDER BY id ASC');
      if (res.rows && res.rows.length > 0) {
        return res.rows.map(this.mapRowToEntitlement);
      }
    } catch {}

    return this.inMemoryEntitlements;
  }

  public static async findByProvider(provider: string): Promise<DataEntitlement[]> {
    try {
      const res = await query('SELECT * FROM data_entitlements WHERE provider = $1', [provider.toUpperCase()]);
      if (res.rows && res.rows.length > 0) {
        return res.rows.map(this.mapRowToEntitlement);
      }
    } catch {}

    return this.inMemoryEntitlements.filter(e => e.provider.toUpperCase() === provider.toUpperCase());
  }

  public static async checkPermission(
    provider: string,
    dataset: string,
    purpose: 'ACADEMIC_RESEARCH' | 'PRIVATE_DEV' | 'EDUCATIONAL_DEMO' | 'COMMERCIAL',
    action: 'INTERNAL_STORAGE' | 'PRIVATE_DISPLAY' | 'EDUCATIONAL_DISPLAY' | 'PUBLIC_DISPLAY' | 'REDISTRIBUTION'
  ): Promise<{ allowed: boolean; requiredDelaySeconds: number; reason: string }> {
    const entitlements = await this.findAll();
    const matching = entitlements.find(
      e => e.provider.toUpperCase() === provider.toUpperCase() &&
           (e.dataset === dataset || e.dataset === 'ALL') &&
           (e.permittedPurpose === purpose || e.permittedPurpose === 'PRIVATE_DEV')
    );

    if (!matching) {
      return {
        allowed: false,
        requiredDelaySeconds: 0,
        reason: `No entitlement grant found for provider=${provider}, dataset=${dataset}, purpose=${purpose}`,
      };
    }

    let allowed = false;
    switch (action) {
      case 'INTERNAL_STORAGE':
        allowed = matching.internalStorageAllowed;
        break;
      case 'PRIVATE_DISPLAY':
        allowed = matching.privateDisplayAllowed;
        break;
      case 'EDUCATIONAL_DISPLAY':
        allowed = matching.educationalDisplayAllowed;
        break;
      case 'PUBLIC_DISPLAY':
        allowed = matching.publicDisplayAllowed;
        break;
      case 'REDISTRIBUTION':
        allowed = matching.redistributionAllowed;
        break;
    }

    return {
      allowed,
      requiredDelaySeconds: matching.requiredDelaySeconds || 0,
      reason: allowed
        ? `Permitted under ${matching.agreementReference}`
        : `Action ${action} is prohibited under ${matching.agreementReference}`,
    };
  }

  private static mapRowToEntitlement(row: any): DataEntitlement {
    return {
      id: row.id,
      provider: row.provider,
      dataset: row.dataset,
      permittedPurpose: row.permitted_purpose,
      internalStorageAllowed: row.internal_storage_allowed,
      privateDisplayAllowed: row.private_display_allowed,
      educationalDisplayAllowed: row.educational_display_allowed,
      publicDisplayAllowed: row.public_display_allowed,
      redistributionAllowed: row.redistribution_allowed,
      requiredDelaySeconds: row.required_delay_seconds || 0,
      agreementReference: row.agreement_reference,
      validFrom: row.valid_from,
      validUntil: row.valid_until,
      reviewedAt: row.reviewed_at,
    };
  }
}

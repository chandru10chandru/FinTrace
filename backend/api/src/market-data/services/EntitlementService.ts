import { EntitlementRepository } from '../repositories/EntitlementRepository.js';
import { DataEntitlement } from '../contracts/MarketDataTypes.js';

export class EntitlementService {
  /**
   * Evaluates if a given dataset request complies with licensing regulations
   */
  public static async evaluateAccess(
    provider: string,
    dataset: string,
    purpose: 'ACADEMIC_RESEARCH' | 'PRIVATE_DEV' | 'EDUCATIONAL_DEMO' | 'COMMERCIAL',
    action: 'INTERNAL_STORAGE' | 'PRIVATE_DISPLAY' | 'EDUCATIONAL_DISPLAY' | 'PUBLIC_DISPLAY' | 'REDISTRIBUTION'
  ): Promise<{ allowed: boolean; requiredDelaySeconds: number; reason: string }> {
    return EntitlementRepository.checkPermission(provider, dataset, purpose, action);
  }

  public static async getEntitlementSummary(): Promise<{
    activeEntitlements: DataEntitlement[];
    complianceNotes: string[];
  }> {
    const active = await EntitlementRepository.findAll();
    return {
      activeEntitlements: active,
      complianceNotes: [
        'SEBI Circular Dec 20, 2024: Up to 2 GB academic data allocation per researcher per calendar year.',
        'SEBI Circular May 8, 2026: Mandatory 30-day lag requirement enforced on public educational awareness interfaces.',
        'Upstox Developer Agreement: Analytics Token is strictly for private development and backtesting. Public raw tick redistribution prohibited.',
        'NSE UDiFF Format: Current Common Bhavcopy standard in place since July 8, 2024.',
      ],
    };
  }
}

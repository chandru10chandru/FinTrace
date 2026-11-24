import { MarketBar } from '../contracts/MarketDataTypes.js';

export interface CandleValidationResult {
  isValid: boolean;
  errors: string[];
}

export class CandleValidator {
  /**
   * Validates OHLC consistency according to financial market invariants
   */
  public static validate(bar: Partial<MarketBar>): CandleValidationResult {
    const errors: string[] = [];

    if (bar.openPrice === undefined || isNaN(bar.openPrice) || bar.openPrice <= 0) {
      errors.push(`Invalid openPrice: ${bar.openPrice}`);
    }
    if (bar.highPrice === undefined || isNaN(bar.highPrice) || bar.highPrice <= 0) {
      errors.push(`Invalid highPrice: ${bar.highPrice}`);
    }
    if (bar.lowPrice === undefined || isNaN(bar.lowPrice) || bar.lowPrice <= 0) {
      errors.push(`Invalid lowPrice: ${bar.lowPrice}`);
    }
    if (bar.closePrice === undefined || isNaN(bar.closePrice) || bar.closePrice <= 0) {
      errors.push(`Invalid closePrice: ${bar.closePrice}`);
    }

    if (errors.length === 0) {
      const open = bar.openPrice!;
      const high = bar.highPrice!;
      const low = bar.lowPrice!;
      const close = bar.closePrice!;

      // Invariant 1: High must be >= Low
      if (high < low) {
        errors.push(`High (${high}) cannot be strictly less than Low (${low})`);
      }

      // Invariant 2: High must be >= max(Open, Close)
      if (high < Math.max(open, close)) {
        errors.push(`High (${high}) must be >= max(Open: ${open}, Close: ${close})`);
      }

      // Invariant 3: Low must be <= min(Open, Close)
      if (low > Math.min(open, close)) {
        errors.push(`Low (${low}) must be <= min(Open: ${open}, Close: ${close})`);
      }
    }

    if (bar.volume !== undefined && (isNaN(bar.volume) || bar.volume < 0)) {
      errors.push(`Volume cannot be negative: ${bar.volume}`);
    }

    if (!bar.barTimestamp || isNaN(Date.parse(bar.barTimestamp))) {
      errors.push(`Invalid barTimestamp: ${bar.barTimestamp}`);
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  }

  /**
   * Filter and clean a batch of raw candle bars
   */
  public static filterValidBars(bars: Partial<MarketBar>[]): { valid: MarketBar[]; rejected: { bar: Partial<MarketBar>; errors: string[] }[] } {
    const valid: MarketBar[] = [];
    const rejected: { bar: Partial<MarketBar>; errors: string[] }[] = [];

    for (const b of bars) {
      const result = this.validate(b);
      if (result.isValid) {
        valid.push(b as MarketBar);
      } else {
        rejected.push({ bar: b, errors: result.errors });
      }
    }

    return { valid, rejected };
  }
}

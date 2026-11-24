import { MarketInstrument, Exchange } from '../contracts/MarketDataTypes.js';

export interface InstrumentValidationResult {
  isValid: boolean;
  errors: string[];
}

export class InstrumentValidator {
  private static readonly VALID_EXCHANGES: Exchange[] = ['NSE', 'BSE', 'MCX'];
  private static readonly ISIN_REGEX = /^[A-Z]{2}[A-Z0-9]{9}[0-9]$/;

  public static validate(instrument: Partial<MarketInstrument>): InstrumentValidationResult {
    const errors: string[] = [];

    if (!instrument.exchange || !this.VALID_EXCHANGES.includes(instrument.exchange)) {
      errors.push(`Invalid exchange: ${instrument.exchange}. Must be one of ${this.VALID_EXCHANGES.join(', ')}`);
    }

    if (!instrument.symbol || typeof instrument.symbol !== 'string' || instrument.symbol.trim().length === 0) {
      errors.push('Symbol is required and cannot be empty.');
    }

    if (!instrument.instrumentName || typeof instrument.instrumentName !== 'string' || instrument.instrumentName.trim().length === 0) {
      errors.push('Instrument name is required.');
    }

    if (instrument.isin) {
      const cleanIsin = instrument.isin.trim().toUpperCase();
      if (!this.ISIN_REGEX.test(cleanIsin)) {
        errors.push(`Invalid ISIN format: ${instrument.isin}. Must be 12 alphanumeric characters.`);
      }
    }

    if (instrument.tickSize !== undefined && (isNaN(instrument.tickSize) || instrument.tickSize <= 0)) {
      errors.push(`Tick size must be strictly positive: ${instrument.tickSize}`);
    }

    if (instrument.lotSize !== undefined && (isNaN(instrument.lotSize) || instrument.lotSize < 1)) {
      errors.push(`Lot size must be at least 1: ${instrument.lotSize}`);
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  }
}

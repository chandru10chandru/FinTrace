import { MarketBarRepository } from '../repositories/MarketBarRepository.js';
import { MarketInstrumentRepository } from '../repositories/MarketInstrumentRepository.js';
import { IngestionJobRepository } from '../repositories/IngestionJobRepository.js';
import { UpstoxClient } from '../providers/upstox/UpstoxClient.js';
import { MarketBar, Timeframe } from '../contracts/MarketDataTypes.js';

export class HistoricalService {
  private static upstoxClient = new UpstoxClient();

  /**
   * Get historical OHLCV bars for an instrument, backfilling if missing
   */
  public static async getCandles(
    instrumentId: number,
    timeframe: Timeframe = '1d',
    fromDate?: string,
    toDate?: string
  ): Promise<MarketBar[]> {
    const existing = await MarketBarRepository.findBars(instrumentId, timeframe, fromDate, toDate);
    if (existing.length > 0) {
      return existing;
    }

    // Backfill from provider
    const inst = await MarketInstrumentRepository.findById(instrumentId);
    if (!inst) {
      throw new Error(`Instrument ID ${instrumentId} not found.`);
    }

    const defaultTo = toDate || new Date().toISOString().slice(0, 10);
    const defaultFrom = fromDate || new Date(Date.now() - 30 * 86400000).toISOString().slice(0, 10);

    const providerKey = inst.isin
      ? `${inst.exchange}_EQ|${inst.isin}`
      : `${inst.exchange}_INDEX|${inst.symbol}`;

    const fetchedBars = await this.upstoxClient.fetchHistoricalCandles(
      providerKey,
      timeframe,
      defaultFrom,
      defaultTo,
      { instrumentId: inst.id, symbol: inst.symbol, exchange: inst.exchange }
    );

    if (fetchedBars.length > 0) {
      await MarketBarRepository.upsertBars(fetchedBars);
    }

    return fetchedBars;
  }

  /**
   * Controlled backfill job across date windows with chunking and rate limits
   */
  public static async executeBackfillJob(
    instrumentId: number,
    timeframe: Timeframe,
    startDateStr: string,
    endDateStr: string
  ): Promise<{ fetched: number; inserted: number; updated: number }> {
    const job = await IngestionJobRepository.createJob({
      jobType: 'HISTORICAL_BACKFILL',
      provider: 'UPSTOX',
      dataset: `CANDLES_${timeframe.toUpperCase()}`,
      metadata: { instrumentId, timeframe, startDateStr, endDateStr },
    });

    try {
      const inst = await MarketInstrumentRepository.findById(instrumentId);
      if (!inst) throw new Error(`Instrument not found: ${instrumentId}`);

      const providerKey = inst.isin
        ? `${inst.exchange}_EQ|${inst.isin}`
        : `${inst.exchange}_INDEX|${inst.symbol}`;

      const fetchedBars = await this.upstoxClient.fetchHistoricalCandles(
        providerKey,
        timeframe,
        startDateStr,
        endDateStr,
        { instrumentId: inst.id, symbol: inst.symbol, exchange: inst.exchange }
      );

      const { inserted, updated } = await MarketBarRepository.upsertBars(fetchedBars);

      await IngestionJobRepository.completeJob(job.id!, {
        fetched: fetchedBars.length,
        inserted,
        rejected: 0,
      });

      return { fetched: fetchedBars.length, inserted, updated };
    } catch (err: any) {
      await IngestionJobRepository.failJob(job.id!, err.message);
      throw err;
    }
  }
}

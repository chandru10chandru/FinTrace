import { MarketInstrumentRepository } from '../repositories/MarketInstrumentRepository.js';
import { MarketInstrument, Exchange } from '../contracts/MarketDataTypes.js';
import { UpstoxClient } from '../providers/upstox/UpstoxClient.js';
import { IngestionJobRepository } from '../repositories/IngestionJobRepository.js';

export class InstrumentService {
  private static upstoxClient = new UpstoxClient();

  public static async getInstruments(exchange?: Exchange): Promise<MarketInstrument[]> {
    return MarketInstrumentRepository.findAll(exchange);
  }

  public static async getInstrumentById(id: number): Promise<MarketInstrument | null> {
    return MarketInstrumentRepository.findById(id);
  }

  public static async getInstrumentBySymbol(symbol: string, exchange?: Exchange): Promise<MarketInstrument | null> {
    return MarketInstrumentRepository.findBySymbol(symbol, exchange);
  }

  public static async getSupportedIndices(): Promise<MarketInstrument[]> {
    return MarketInstrumentRepository.findIndices();
  }

  public static async getInstrumentsForCompany(companyId: number): Promise<MarketInstrument[]> {
    return MarketInstrumentRepository.findByCompanyId(companyId);
  }

  /**
   * Run daily instrument master synchronization across Upstox and Exchanges
   */
  public static async syncInstrumentUniverse(): Promise<{ fetched: number; inserted: number; rejected: number }> {
    const job = await IngestionJobRepository.createJob({
      jobType: 'INSTRUMENT_SYNC',
      provider: 'UPSTOX',
      dataset: 'INSTRUMENT_MASTER',
    });

    try {
      const rawInstruments = await this.upstoxClient.downloadInstrumentMaster('NSE');
      let inserted = 0;
      let rejected = 0;

      for (const inst of rawInstruments) {
        if (!inst.symbol || !inst.exchange) {
          rejected++;
          continue;
        }
        await MarketInstrumentRepository.upsert(inst);
        inserted++;
      }

      await IngestionJobRepository.completeJob(job.id!, {
        fetched: rawInstruments.length,
        inserted,
        rejected,
      });

      return { fetched: rawInstruments.length, inserted, rejected };
    } catch (err: any) {
      await IngestionJobRepository.failJob(job.id!, err.message);
      throw err;
    }
  }
}

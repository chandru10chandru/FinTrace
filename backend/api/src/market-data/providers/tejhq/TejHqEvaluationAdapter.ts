import { IMarketDataProvider } from '../../contracts/IMarketDataProvider.js';
import {
  MarketInstrument,
  MarketQuote,
  MarketBar,
  Timeframe,
  Exchange,
  FeedHealthState,
} from '../../contracts/MarketDataTypes.js';

export class TejHqEvaluationAdapter implements IMarketDataProvider {
  public readonly providerName = 'TEJHQ';
  private static readonly WEBSITE = 'https://tejhq.dev/';

  public static getLicensingEvaluation(): Record<string, any> {
    return {
      provider: 'TejHQ',
      website: this.WEBSITE,
      targetDatasets: ['NSE_EOD_HISTORY', 'BSE_EOD_HISTORY', 'CORPORATE_ACTIONS_ADJUSTED'],
      licensingStatus: 'EVALUATED_STANDBY',
      currentLicenseType: 'Personal Permitted Research Tier',
      commercialOrMultiUserAllowed: false,
      recommendation: 'Keep as auxiliary research adapter. Do not make core FinTrace architecture dependent on it.',
    };
  }

  public async fetchInstruments(_exchange?: Exchange): Promise<MarketInstrument[]> {
    throw new Error('TEJHQ_STANDBY: TejHQ adapter is in evaluation mode. Core ingestion uses Upstox and Official Exchange Reports.');
  }

  public async fetchQuote(_key: string): Promise<MarketQuote> {
    throw new Error('TEJHQ_STANDBY: Real-time quotes not enabled for personal tier.');
  }

  public async fetchHistoricalCandles(
    _key: string,
    _timeframe: Timeframe,
    _from: string,
    _to: string
  ): Promise<MarketBar[]> {
    throw new Error('TEJHQ_STANDBY: Historical EOD backfill through TejHQ requires active research license.');
  }

  public async connectLiveFeed(): Promise<void> {
    throw new Error('TEJHQ_STANDBY: Live feed unsupported on TejHQ personal tier.');
  }

  public async disconnectLiveFeed(): Promise<void> {}
  public async subscribe(_keys: string[]): Promise<void> {}
  public async unsubscribe(_keys: string[]): Promise<void> {}

  public getHealth(): FeedHealthState {
    return {
      provider: 'TEJHQ',
      status: 'DISABLED_BY_ENTITLEMENT',
      lastConnectedAt: null,
      lastHeartbeatAt: null,
      reconnectAttempts: 0,
      subscribedInstrumentsCount: 0,
      messagesReceivedCount: 0,
      lastError: 'TejHQ evaluated for research; disabled by entitlement until multi-user agreement executed.',
    };
  }
}

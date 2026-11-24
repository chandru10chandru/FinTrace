import { IMarketDataProvider } from '../../contracts/IMarketDataProvider.js';
import {
  MarketInstrument,
  MarketQuote,
  MarketBar,
  Timeframe,
  Exchange,
  FeedHealthState,
} from '../../contracts/MarketDataTypes.js';

/**
 * Base Abstract Adapter for Paid Broker APIs
 * Preserves the uniform FinTrace provider contract so paid providers
 * (Zerodha Kite, DhanHQ, FYERS, Angel One) can be attached seamlessly later.
 */
abstract class BaseBrokerAdapter implements IMarketDataProvider {
  abstract readonly providerName: string;
  abstract readonly docsUrl: string;

  public async fetchInstruments(_exchange?: Exchange): Promise<MarketInstrument[]> {
    throw new Error(`${this.providerName}_PAID_REQUIRED: This provider requires an active API subscription (${this.docsUrl}). FinTrace currently targets ₹0/mo.`);
  }

  public async fetchQuote(_key: string): Promise<MarketQuote> {
    throw new Error(`${this.providerName}_PAID_REQUIRED: Real-time quotes require paid subscription.`);
  }

  public async fetchHistoricalCandles(_key: string, _tf: Timeframe, _from: string, _to: string): Promise<MarketBar[]> {
    throw new Error(`${this.providerName}_PAID_REQUIRED: Historical data requires active broker token.`);
  }

  public async connectLiveFeed(): Promise<void> {
    throw new Error(`${this.providerName}_PAID_REQUIRED: WebSocket streaming requires active broker subscription.`);
  }

  public async disconnectLiveFeed(): Promise<void> {}
  public async subscribe(_keys: string[]): Promise<void> {}
  public async unsubscribe(_keys: string[]): Promise<void> {}

  public getHealth(): FeedHealthState {
    return {
      provider: this.providerName,
      status: 'DISABLED_BY_ENTITLEMENT',
      lastConnectedAt: null,
      lastHeartbeatAt: null,
      reconnectAttempts: 0,
      subscribedInstrumentsCount: 0,
      messagesReceivedCount: 0,
      lastError: `Paid provider ${this.providerName} not enabled in zero-subscription prototype.`,
    };
  }
}

export class DhanHqAdapter extends BaseBrokerAdapter {
  public readonly providerName = 'DHANHQ';
  public readonly docsUrl = 'https://dhanhq.co/docs/v2/';
}

export class ZerodhaKiteAdapter extends BaseBrokerAdapter {
  public readonly providerName = 'ZERODHA_KITE';
  public readonly docsUrl = 'https://kite.trade/docs/connect/v3/';
}

export class FyersAdapter extends BaseBrokerAdapter {
  public readonly providerName = 'FYERS';
  public readonly docsUrl = 'https://fyers.in/api-docs/v3/';
}

export class AngelOneSmartApiAdapter extends BaseBrokerAdapter {
  public readonly providerName = 'ANGEL_ONE';
  public readonly docsUrl = 'https://smartapi.angelone.in/docs';
}

export const FUTURE_PROVIDER_REGISTRY = {
  DHANHQ: new DhanHqAdapter(),
  ZERODHA_KITE: new ZerodhaKiteAdapter(),
  FYERS: new FyersAdapter(),
  ANGEL_ONE: new AngelOneSmartApiAdapter(),
};

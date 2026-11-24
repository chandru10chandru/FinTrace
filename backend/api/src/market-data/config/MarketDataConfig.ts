import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Ensure .env is loaded
dotenv.config({ path: path.resolve(__dirname, '../../../../../.env') });
dotenv.config();

export interface MarketDataConfigValues {
  enabled: boolean;
  provider: string;
  cacheTtlSeconds: number;
  timezone: string;
  upstox: {
    analyticsToken: string;
    apiBaseUrl: string;
    wsUrl: string;
    hasValidToken: boolean;
  };
  indianStockMarketApi: {
    baseUrl: string;
    enabled: boolean;
  };
  nseMcp: {
    bhavcopyUrl: string;
    snapshotUrl: string;
    enabled: boolean;
  };
  storage: {
    nseReportsDir: string;
    bseReportsDir: string;
    sebiAcademicDataDir: string;
  };
  server: {
    wsPort: number;
  };
}

export class MarketDataConfig {
  private static instance: MarketDataConfigValues;

  public static get(): MarketDataConfigValues {
    if (!this.instance) {
      const analyticsToken = process.env.UPSTOX_ANALYTICS_TOKEN || '';
      const hasValidToken = Boolean(
        analyticsToken &&
        analyticsToken.trim().length > 10 &&
        !analyticsToken.includes('your_upstox_analytics_token')
      );

      this.instance = {
        enabled: process.env.MARKET_DATA_ENABLED !== 'false',
        provider: (process.env.MARKET_DATA_PROVIDER || 'upstox').toLowerCase(),
        cacheTtlSeconds: parseInt(process.env.MARKET_DATA_CACHE_TTL || '60', 10),
        timezone: process.env.MARKET_DATA_TIMEZONE || 'Asia/Kolkata',
        upstox: {
          analyticsToken,
          apiBaseUrl: process.env.UPSTOX_API_BASE_URL || 'https://api.upstox.com',
          wsUrl: process.env.UPSTOX_WS_URL || 'wss://api.upstox.com/v3/feed/market-data-feed',
          hasValidToken,
        },
        indianStockMarketApi: {
          baseUrl: process.env.INDIAN_STOCK_MARKET_API_URL || 'https://indian-stock-market-api.vercel.app',
          enabled: process.env.INDIAN_STOCK_MARKET_API_ENABLED !== 'false',
        },
        nseMcp: {
          bhavcopyUrl: process.env.NSE_MCP_BHAVCOPY_URL || 'https://mcp.nseindia.in/bhavcopy/cm/mcp',
          snapshotUrl: process.env.NSE_MCP_SNAPSHOT_URL || 'https://mcp.nseindia.in/market/snapshot/mcp',
          enabled: process.env.NSE_MCP_ENABLED !== 'false',
        },
        storage: {
          nseReportsDir: process.env.NSE_DATA_REPORTS_DIR || path.resolve(__dirname, '../../../../data/reports/nse'),
          bseReportsDir: process.env.BSE_DATA_REPORTS_DIR || path.resolve(__dirname, '../../../../data/reports/bse'),
          sebiAcademicDataDir: process.env.SEBI_ACADEMIC_DATA_DIR || path.resolve(__dirname, '../../../../data/research/sebi'),
        },
        server: {
          wsPort: parseInt(process.env.MARKET_DATA_WS_PORT || '3002', 10),
        },
      };
    }
    return this.instance;
  }

  /**
   * Sanitized configuration for logging / diagnostic endpoints.
   * Strips out authorization tokens and sensitive secrets.
   */
  public static getSanitizedSummary(): Record<string, any> {
    const cfg = this.get();
    return {
      enabled: cfg.enabled,
      provider: cfg.provider,
      cacheTtlSeconds: cfg.cacheTtlSeconds,
      timezone: cfg.timezone,
      upstox: {
        configured: cfg.upstox.hasValidToken,
        apiBaseUrl: cfg.upstox.apiBaseUrl,
        tokenLength: cfg.upstox.analyticsToken ? cfg.upstox.analyticsToken.length : 0,
        tokenMasked: cfg.upstox.hasValidToken
          ? `${cfg.upstox.analyticsToken.slice(0, 4)}...${cfg.upstox.analyticsToken.slice(-4)}`
          : 'NOT_CONFIGURED',
      },
      server: {
        wsPort: cfg.server.wsPort,
      },
    };
  }
}

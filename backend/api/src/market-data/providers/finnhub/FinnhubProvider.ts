export interface FinnhubNewsArticle {
  category: string;
  datetime: number;
  headline: string;
  id: number;
  image?: string;
  related?: string;
  source: string;
  summary: string;
  url: string;
}

export interface FinnhubCompanyProfile {
  country: string;
  currency: string;
  exchange: string;
  ipo: string;
  marketCapitalization: number;
  name: string;
  phone?: string;
  shareOutstanding?: number;
  ticker: string;
  weburl?: string;
  logo?: string;
  finnhubIndustry?: string;
}

/**
 * Provider for Finnhub Financial API
 * Documentation: https://finnhub.io/docs/api
 * API Key: dc2sobhr01quhc9kul00dc2sobhr01quhc9kul0g
 *
 * Powers institutional market news, macroeconomic headlines, and global company profiles.
 */
export class FinnhubProvider {
  public readonly providerName = 'FINNHUB';
  private readonly baseUrl = 'https://finnhub.io/api/v1';
  private readonly apiKey: string;

  constructor() {
    this.apiKey = process.env.FINNHUB_API_KEY || 'dc2sobhr01quhc9kul00dc2sobhr01quhc9kul0g';
  }

  public get hasValidKey(): boolean {
    return Boolean(this.apiKey && this.apiKey.length >= 10);
  }

  /**
   * Fetch live institutional market news
   * Endpoint: GET /news?category={category}&token={key}
   */
  public async fetchMarketNews(category = 'general'): Promise<FinnhubNewsArticle[]> {
    try {
      const url = `${this.baseUrl}/news?category=${encodeURIComponent(category)}&token=${this.apiKey}`;
      const res = await fetch(url, {
        headers: { 'Accept': 'application/json' },
        signal: AbortSignal.timeout(6000),
      });

      if (!res.ok) {
        throw new Error(`Finnhub news request failed with status ${res.status}`);
      }

      const articles: FinnhubNewsArticle[] = await res.json();
      return Array.isArray(articles) ? articles.slice(0, 15) : [];
    } catch (err: any) {
      console.warn(`[FinnhubProvider] Market news error: ${err.message}`);
      return [];
    }
  }

  /**
   * Fetch company profile metadata
   * Endpoint: GET /stock/profile2?symbol={symbol}&token={key}
   */
  public async fetchCompanyProfile(symbol: string): Promise<FinnhubCompanyProfile | null> {
    try {
      const url = `${this.baseUrl}/stock/profile2?symbol=${encodeURIComponent(symbol)}&token=${this.apiKey}`;
      const res = await fetch(url, {
        headers: { 'Accept': 'application/json' },
        signal: AbortSignal.timeout(5000),
      });

      if (!res.ok) return null;
      return await res.json();
    } catch {
      return null;
    }
  }
}

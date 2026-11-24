/**
 * FinTrace Base Scraper with Browser Emulation Headers
 * Incorporates fingerprint headers from Botasaurus / Scrapling
 */

export interface ScraperResponse<T> {
  success: boolean;
  source: string;
  url: string;
  timestamp: string;
  latencyMs: number;
  data: T;
  cached?: boolean;
}

export abstract class BaseScraper<T> {
  protected domain: string;
  protected maxRetries: number;
  protected timeoutMs: number;

  constructor(domain: string, maxRetries = 2, timeoutMs = 8000) {
    this.domain = domain;
    this.maxRetries = maxRetries;
    this.timeoutMs = timeoutMs;
  }

  public getDomain(): string {
    return this.domain;
  }

  /**
   * Resilient HTTP request with browser headers (Botasaurus style)
   */
  protected async fetchWithEmulation(url: string, options: RequestInit = {}): Promise<Response> {
    const headers = {
      'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
      'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8,application/signed-exchange;v=b3;q=0.7',
      'Accept-Language': 'en-US,en;q=0.9,en-IN;q=0.8',
      'Sec-Ch-Ua': '"Not/A)Brand";v="8", "Chromium";v="126", "Google Chrome";v="126"',
      'Sec-Ch-Ua-Mobile': '?0',
      'Sec-Ch-Ua-Platform': '"macOS"',
      'Sec-Fetch-Dest': 'document',
      'Sec-Fetch-Mode': 'navigate',
      'Sec-Fetch-Site': 'none',
      'Sec-Fetch-User': '?1',
      'Upgrade-Insecure-Requests': '1',
      ...options.headers,
    };

    let attempt = 0;
    while (attempt <= this.maxRetries) {
      try {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), this.timeoutMs);

        const res = await fetch(url, {
          ...options,
          headers,
          signal: controller.signal,
        });

        clearTimeout(timeout);
        return res;
      } catch (err: any) {
        attempt++;
        if (attempt > this.maxRetries) {
          throw new Error(`Failed request to ${url} after ${this.maxRetries} retries: ${err.message}`);
        }
        // Exponential backoff
        await new Promise((r) => setTimeout(r, Math.pow(2, attempt) * 400));
      }
    }

    throw new Error(`Exhausted retries for ${url}`);
  }

  public abstract scrape(symbol: string): Promise<ScraperResponse<T>>;
}

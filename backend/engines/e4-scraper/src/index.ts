/**
 * FinTrace Engine 4 — Concurrent Market Web Scraper & Report Synthesizer
 */
export * from './queue/ConcurrencyQueue.js';
export * from './scrapers/BaseScraper.js';
export * from './scrapers/BseAnnouncementsScraper.js';
export * from './scrapers/NseReportsScraper.js';
export * from './normalizers/ReportNormalizer.js';

import { ConcurrencyQueue } from './queue/ConcurrencyQueue.js';
import { BseAnnouncementsScraper } from './scrapers/BseAnnouncementsScraper.js';
import { NseReportsScraper } from './scrapers/NseReportsScraper.js';
import { ReportNormalizer, UnifiedResearchReport } from './normalizers/ReportNormalizer.js';

export class ScrapingEngineService {
  private static instance: ScrapingEngineService;
  private queue: ConcurrencyQueue;
  private bseScraper: BseAnnouncementsScraper;
  private nseScraper: NseReportsScraper;

  private constructor() {
    this.queue = new ConcurrencyQueue(4, 600);
    this.bseScraper = new BseAnnouncementsScraper();
    this.nseScraper = new NseReportsScraper();
  }

  public static getInstance(): ScrapingEngineService {
    if (!ScrapingEngineService.instance) {
      ScrapingEngineService.instance = new ScrapingEngineService();
    }
    return ScrapingEngineService.instance;
  }

  public async generateComprehensiveReport(
    companySymbol: string,
    companyName: string,
    query: string,
    databaseFilings: any[] = []
  ): Promise<UnifiedResearchReport> {
    // Run scrapers concurrently via the rate-limiting queue
    const [bseResult, nseResult] = await Promise.all([
      this.queue.enqueue({
        id: `bse-${companySymbol}`,
        domain: this.bseScraper.getDomain(),
        priority: 10,
        execute: () => this.bseScraper.scrape(companySymbol),
      }),
      this.queue.enqueue({
        id: `nse-${companySymbol}`,
        domain: this.nseScraper.getDomain(),
        priority: 10,
        execute: () => this.nseScraper.scrape(companySymbol),
      }),
    ]);

    return ReportNormalizer.synthesizeReport(
      companySymbol,
      companyName,
      query,
      databaseFilings,
      bseResult.data,
      nseResult.data
    );
  }

  public getQueueMetrics() {
    return this.queue.getMetrics();
  }
}

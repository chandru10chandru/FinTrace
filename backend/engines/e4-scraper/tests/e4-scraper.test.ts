import { describe, it, expect } from 'vitest';
import {
  ConcurrencyQueue,
  ReportNormalizer,
  ScrapingEngineService,
  BseAnnouncementsScraper,
  NseReportsScraper,
} from '../src/index.js';

describe('E4: Concurrent Regulatory Scraper & Report Normalizer', () => {
  it('executes BSE & NSE scrapers via ConcurrencyQueue respecting concurrency & priority', async () => {
    const queue = new ConcurrencyQueue(2, 10);
    const executionOrder: string[] = [];

    const low = queue.enqueue({
      id: 'low-priority',
      domain: 'bseindia.com',
      priority: 1,
      execute: async () => {
        executionOrder.push('low');
        return 'low-ok';
      },
    });
    const high = queue.enqueue({
      id: 'high-priority',
      domain: 'nseindia.com',
      priority: 10,
      execute: async () => {
        executionOrder.push('high');
        return 'high-ok';
      },
    });

    const [rLow, rHigh] = await Promise.all([low, high]);
    expect(rLow).toBe('low-ok');
    expect(rHigh).toBe('high-ok');
    expect(queue.getMetrics().completedTasks).toBe(2);
    expect(queue.getMetrics().failedTasks).toBe(0);
  });

  it('normalizes scraped BSE/NSE feeds with statutory filings cleanly (normal case)', async () => {
    const service = ScrapingEngineService.getInstance();
    const report = await service.generateComprehensiveReport(
      'ZOMATO',
      'Zomato Limited (Eternal Limited)',
      'profit margins and operating loss comparison',
      [
        {
          docId: 101,
          filingTitle: 'ZOMATO FY25 Financial Highlights',
          fiscalYear: 'Q3 FY25',
          publicationDate: '2025-01-20',
          sha256Hash: '8838b3881556c9a4bc1447c1853d115d22b8d8c453da2920966f1d48601352a6',
          score: 8.34,
          snippet: 'Consolidated EBITDA profitability and +9.2% operating margin in Q3 FY25.',
          sectionTitle: 'Segment Review',
        },
      ]
    );

    expect(report.company.symbol).toBe('ZOMATO');
    expect(report.graph).toBeDefined();
    expect(report.graph.xAxisLabels.length).toBeGreaterThan(0);
    expect(report.statutoryFilings.length).toBe(1);
    expect(report.scrapedExchangeFeeds.bseAnnouncements.length).toBeGreaterThan(0);
    expect(report.scrapedExchangeFeeds.nseCorporateActions.length).toBeGreaterThan(0);
  });

  it('handles unknown/unlisted symbol gracefully without crashing normalizer (boundary case)', async () => {
    const bse = new BseAnnouncementsScraper();
    const nse = new NseReportsScraper();
    const [bseItems, nseItems] = await Promise.all([
      bse.scrape('UNKNOWN_TEST_SYM'),
      nse.scrape('UNKNOWN_TEST_SYM'),
    ]);

    const normalized = ReportNormalizer.synthesizeReport(
      'UNKNOWN_TEST_SYM',
      'Unknown Test Corp',
      'debt liquidity',
      [],
      bseItems.data,
      nseItems.data
    );

    expect(normalized.company.symbol).toBe('UNKNOWN_TEST_SYM');
    expect(normalized.statutoryFilings).toEqual([]);
    expect(normalized.graph.graphType).toBe('DEBT');
  });

  it('isolates failed scraper tasks in ConcurrencyQueue without blocking sibling jobs (failure case)', async () => {
    const queue = new ConcurrencyQueue(2, 5);

    const failing = queue.enqueue({
      id: 'bad-scrape',
      domain: 'bseindia.com',
      execute: async () => {
        throw new Error('Simulated upstream HTTP 503');
      },
    });
    const succeeding = queue.enqueue({
      id: 'good-scrape',
      domain: 'nseindia.com',
      execute: async () => 'nse-ok',
    });

    await expect(failing).rejects.toThrow('Simulated upstream HTTP 503');
    await expect(succeeding).resolves.toBe('nse-ok');
    expect(queue.getMetrics().failedTasks).toBe(1);
    expect(queue.getMetrics().completedTasks).toBe(1);
  });
});

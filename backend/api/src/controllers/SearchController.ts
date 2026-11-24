import { Request, Response, NextFunction } from 'express';
import { SearchEngineService } from '../services/SearchEngineInstance.js';
import { ScrapingEngineService } from '@fintrace/e4-scraper';

export class SearchController {
  public static async executeSearch(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { query, companySymbol, fiscalYear, k } = req.body;

      if (!query || typeof query !== 'string' || query.trim().length === 0) {
        res.status(400).json({
          error: {
            message: 'Query parameter is required and must be a non-empty string.',
            status: 400,
          },
        });
        return;
      }

      const searchEngine = SearchEngineService.getInstance();
      const results = searchEngine.search(query, {
        companySymbol: companySymbol || undefined,
        fiscalYear: fiscalYear || undefined,
        k: k ? parseInt(k, 10) : 10,
      });

      res.json({
        success: true,
        query,
        filters: {
          companySymbol: companySymbol || null,
          fiscalYear: fiscalYear || null,
        },
        count: results.length,
        data: results,
      });
    } catch (err) {
      next(err);
    }
  }

  public static async generateReport(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { query, companySymbol, companyName, fiscalYear } = req.body;

      if (!query || typeof query !== 'string' || query.trim().length === 0) {
        res.status(400).json({
          error: {
            message: 'Query parameter is required to generate a research report.',
            status: 400,
          },
        });
        return;
      }

      const sym = companySymbol || 'HDFCBANK';
      const name = companyName || sym;

      const searchEngine = SearchEngineService.getInstance();
      const dbFindings = searchEngine.search(query, {
        companySymbol: sym,
        fiscalYear: fiscalYear || undefined,
        k: 5,
      });

      const scrapingService = ScrapingEngineService.getInstance();
      const report = await scrapingService.generateComprehensiveReport(
        sym,
        name,
        query,
        dbFindings
      );

      res.json({
        success: true,
        report,
      });
    } catch (err) {
      next(err);
    }
  }
}

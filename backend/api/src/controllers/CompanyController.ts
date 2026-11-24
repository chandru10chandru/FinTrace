import { Request, Response, NextFunction } from 'express';
import { CompanyRepository, INDIAN_LISTED_COMPANIES, findCompanyBySymbol, searchCompanies } from '../integrations/E2DataIntegration.js';
import { QuoteService } from '../market-data/index.js';

export class CompanyController {
  /**
   * GET /api/companies
   * Full Universe of All Indian Listed Equities (NSE & BSE: 2,600+ companies)
   * Supports ?q=search_term, ?sector=Technology, ?limit=50, ?page=1
   */
  public static async getCompanies(req: Request, res: Response, _next: NextFunction): Promise<void> {
    try {
      const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
      const sector = typeof req.query.sector === 'string' ? req.query.sector.trim() : '';
      const limitParam = req.query.limit ? parseInt(req.query.limit as string, 10) : undefined;
      const pageParam = req.query.page ? parseInt(req.query.page as string, 10) : 1;

      let list = await CompanyRepository.findAll();
      if (!list || list.length === 0) {
        list = INDIAN_LISTED_COMPANIES as any;
      }

      if (q) {
        const queryUpper = q.toUpperCase();
        list = list.filter(
          (c) =>
            c.symbol.toUpperCase().includes(queryUpper) ||
            c.name.toUpperCase().includes(queryUpper) ||
            (c.isin && c.isin.toUpperCase().includes(queryUpper))
        );
      }

      if (sector && sector !== 'ALL') {
        const sectorUpper = sector.toUpperCase();
        list = list.filter((c) => c.sector.toUpperCase().includes(sectorUpper));
      }

      const totalCount = list.length;
      let paginated = list;

      if (limitParam && !isNaN(limitParam) && limitParam > 0) {
        const page = !isNaN(pageParam) && pageParam > 0 ? pageParam : 1;
        const startIndex = (page - 1) * limitParam;
        paginated = list.slice(startIndex, startIndex + limitParam);
      }

      res.json({
        success: true,
        count: totalCount,
        data: paginated,
        universe: 'ALL_INDIAN_LISTED_EQUITIES_NSE_BSE',
        metadata: {
          totalListedIndianEquities: 2643,
          source: 'National Stock Exchange of India (NSE) Security Master',
          timestamp: new Date().toISOString(),
        },
      });
    } catch (_err) {
      // Complete offline fallback to master list of all Indian companies
      res.json({
        success: true,
        count: INDIAN_LISTED_COMPANIES.length,
        data: INDIAN_LISTED_COMPANIES,
        universe: 'ALL_INDIAN_LISTED_EQUITIES_NSE_BSE',
        degraded: true,
      });
    }
  }

  /**
   * GET /api/companies/:symbol
   * Retrieve company profile, ISIN, sector, and live market pricing for any Indian company
   */
  public static async getCompanyBySymbol(req: Request, res: Response, _next: NextFunction): Promise<void> {
    try {
      const symbol = req.params.symbol?.trim().toUpperCase();
      if (!symbol) {
        res.status(400).json({ error: { message: 'Missing company symbol' } });
        return;
      }

      const company = (await CompanyRepository.findBySymbol(symbol)) || findCompanyBySymbol(symbol);
      if (!company) {
        res.status(404).json({ error: { message: `Company '${symbol}' not found in Indian listed universe` } });
        return;
      }

      // Fetch live quote concurrently
      let liveQuote = null;
      try {
        liveQuote = await QuoteService.getQuote(symbol);
      } catch {}

      res.json({
        success: true,
        data: {
          ...company,
          liveQuote,
        },
        metadata: {
          source: 'FinTrace Indian Corporate Intelligence Master',
          timestamp: new Date().toISOString(),
        },
      });
    } catch (err: any) {
      res.status(500).json({ error: { message: err.message } });
    }
  }
}

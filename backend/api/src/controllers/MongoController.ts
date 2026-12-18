import { Request, Response, NextFunction } from 'express';
import {
  checkMongoConnection,
  getMongoDb,
  getCompaniesCollection,
  getFilingsCollection,
  getFilingSectionsCollection,
  getQuartersCollection,
  getCorporateActionsCollection,
  getMarketQuotesCollection,
  seedMongoDatabase,
} from '@fintrace/e2-data';

export class MongoController {
  /**
   * GET /api/mongo/status
   * Health and telemetry for MongoDB Atlas connection
   */
  public static async getStatus(_req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const status = await checkMongoConnection();
      res.json({
        success: status.connected,
        status: status.connected ? 'ONLINE' : 'DEGRADED',
        database: status.database || 'fintrace_db',
        latencyMs: status.latencyMs,
        collections: status.collections || {},
        error: status.error,
        timestamp: new Date().toISOString(),
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * GET /api/mongo/filings
   * Retrieve filings from MongoDB with symbol, quarter, fiscalYear filters
   */
  public static async getFilings(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const symbol = req.query.symbol ? (req.query.symbol as string).trim().toUpperCase() : undefined;
      const quarter = req.query.quarter ? (req.query.quarter as string).trim().toUpperCase() : undefined;
      const year = req.query.year ? (req.query.year as string).trim().toUpperCase() : undefined;
      const type = req.query.type ? (req.query.type as string).trim().toUpperCase() : undefined;
      const limit = req.query.limit ? Math.min(parseInt(req.query.limit as string, 10), 100) : 50;

      const filingsCol = await getFilingsCollection();
      const filter: Record<string, any> = {};

      if (symbol) filter.companySymbol = symbol;
      if (quarter) filter.quarter = quarter;
      if (year) filter.fiscalYear = year;
      if (type) filter.filingType = type;

      const results = await filingsCol
        .find(filter)
        .sort({ publicationDate: -1 })
        .limit(limit)
        .toArray();

      res.json({
        success: true,
        count: results.length,
        data: results,
        metadata: {
          database: 'MongoDB Atlas (fintrace_db.filings)',
          filter,
          timestamp: new Date().toISOString(),
        },
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * GET /api/mongo/quarters/:symbol
   * Retrieve multi-period quarterly financial results matrix (Q1-Q4 across FY23-FY25) from MongoDB
   */
  public static async getQuarters(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const symbol = req.params.symbol?.trim().toUpperCase();
      if (!symbol) {
        res.status(400).json({ error: { message: 'Missing stock symbol' } });
        return;
      }

      const quartersCol = await getQuartersCollection();
      const rows = await quartersCol
        .find({ companySymbol: symbol })
        .sort({ periodEnd: -1 })
        .toArray();

      res.json({
        success: true,
        symbol,
        count: rows.length,
        data: rows,
        metadata: {
          database: 'MongoDB Atlas (fintrace_db.quarterly_fundamentals)',
          timestamp: new Date().toISOString(),
        },
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * GET /api/mongo/sections/:symbol
   * Retrieve verifiable filing sections with text content and SHA-256 hashes
   */
  public static async getSections(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const symbol = req.params.symbol?.trim().toUpperCase();
      const q = req.query.q ? (req.query.q as string).trim() : undefined;
      const limit = req.query.limit ? Math.min(parseInt(req.query.limit as string, 10), 50) : 20;

      if (!symbol) {
        res.status(400).json({ error: { message: 'Missing stock symbol' } });
        return;
      }

      const sectionsCol = await getFilingSectionsCollection();
      const filter: Record<string, any> = { companySymbol: symbol };

      if (q) {
        filter.$text = { $search: q };
      }

      const sections = await sectionsCol
        .find(filter)
        .sort({ sectionNumber: 1 })
        .limit(limit)
        .toArray();

      res.json({
        success: true,
        symbol,
        count: sections.length,
        data: sections,
        metadata: {
          database: 'MongoDB Atlas (fintrace_db.filing_sections)',
          timestamp: new Date().toISOString(),
        },
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * GET /api/mongo/companies
   * Retrieve companies from MongoDB collection
   */
  public static async getCompanies(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const q = req.query.q ? (req.query.q as string).trim().toUpperCase() : undefined;
      const sector = req.query.sector ? (req.query.sector as string).trim() : undefined;
      const limit = req.query.limit ? Math.min(parseInt(req.query.limit as string, 10), 100) : 50;
      const page = req.query.page ? Math.max(parseInt(req.query.page as string, 10), 1) : 1;

      const companiesCol = await getCompaniesCollection();
      const filter: Record<string, any> = {};

      if (q) {
        filter.$or = [
          { symbol: { $regex: q, $options: 'i' } },
          { name: { $regex: q, $options: 'i' } },
        ];
      }

      if (sector && sector !== 'ALL') {
        filter.sector = { $regex: sector, $options: 'i' };
      }

      const totalCount = await companiesCol.countDocuments(filter);
      const data = await companiesCol
        .find(filter)
        .sort({ symbol: 1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .toArray();

      res.json({
        success: true,
        total: totalCount,
        page,
        limit,
        count: data.length,
        data,
        metadata: {
          database: 'MongoDB Atlas (fintrace_db.companies)',
          timestamp: new Date().toISOString(),
        },
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * POST /api/mongo/seed
   * On-demand trigger to refresh or re-seed MongoDB Atlas
   */
  public static async seed(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const summary = await seedMongoDatabase();
      res.json({
        success: true,
        message: 'MongoDB Atlas database populated successfully',
        summary,
        timestamp: new Date().toISOString(),
      });
    } catch (err) {
      next(err);
    }
  }
}

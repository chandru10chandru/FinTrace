import { Request, Response, NextFunction } from 'express';
import { SearchEngineService } from '../services/SearchEngineInstance.js';
import { ScrapingEngineService } from '@fintrace/e4-scraper';
import { QuoteService } from '../market-data/index.js';
import { GeminiFinancialService } from '../services/GeminiFinancialService.js';
import { findCompanyBySymbol } from '@fintrace/e2-data';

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

      const sym = (companySymbol || 'HDFCBANK').toUpperCase().trim();
      const compInfo = findCompanyBySymbol(sym);
      const name = companyName || compInfo?.name || `${sym} Limited`;

      const searchEngine = SearchEngineService.getInstance();
      const dbFindings = searchEngine.search(query, {
        companySymbol: sym,
        fiscalYear: fiscalYear || undefined,
        k: 5,
      });

      // 1. Fetch live market quote, statements & filings concurrently
      const [quoteRes, bsRes, qtrRes] = await Promise.allSettled([
        QuoteService.getQuote(sym),
        QuoteService.getBalanceSheet(sym),
        QuoteService.getQuarterResults(sym),
      ]);

      const liveQuote = quoteRes.status === 'fulfilled' ? quoteRes.value : null;
      const liveBs = bsRes.status === 'fulfilled' ? bsRes.value : null;
      const liveQtr = qtrRes.status === 'fulfilled' ? qtrRes.value : null;

      // 2. Synthesize base report via Engine 4
      const scrapingService = ScrapingEngineService.getInstance();
      const report = await scrapingService.generateComprehensiveReport(
        sym,
        name,
        query,
        dbFindings
      );

      // 3. Inject real-time market data
      if (liveQuote?.ltp) {
        report.company.currentPrice = liveQuote.ltp;
        report.company.marketCapCr = Math.round(liveQuote.ltp * (sym === 'RELIANCE' ? 6760 : sym === 'TCS' ? 3617 : 250));
      }

      // 4. Enrich with Gemini 2.5 Flash Financial Scripting
      try {
        const gemini = GeminiFinancialService.getInstance();
        if (gemini.hasValidKey) {
          const aiReport = await gemini.synthesizeResearchReport({
            symbol: sym,
            name,
            sector: compInfo?.sector || report.company.sector,
            industry: compInfo?.industry,
            quote: liveQuote ? {
              ltp: liveQuote.ltp,
              change: liveQuote.change,
              changePercent: liveQuote.changePercent,
              high52w: liveQuote.high,
              low52w: liveQuote.low,
            } : undefined,
            balanceSheet: liveBs || undefined,
            quarterly: liveQtr || undefined,
            disclosures: dbFindings.map((f: any) => f.snippet || f.sectionTitle),
          });

          if (aiReport) {
            report.executiveSummary.analystVerdict = aiReport.executiveSummary;
            report.executiveSummary.bulletPoints = [
              ...aiReport.investmentThesis,
              `Margin Trajectory: ${aiReport.marginTrajectory}`,
              `Debt & Liquidity: ${aiReport.debtAndLiquidityProfile}`,
            ];
            (report as any).aiSynthesis = aiReport;
            (report as any).provenanceHash = aiReport.provenanceHash;
          }
        }
      } catch (aiErr: any) {
        console.warn(`[SearchController] Gemini report enrichment warning: ${aiErr.message}`);
      }

      res.json({
        success: true,
        report,
      });
    } catch (err) {
      next(err);
    }
  }
}

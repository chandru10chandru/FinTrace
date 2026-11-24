import { Request, Response, NextFunction } from 'express';
import { JobRepository, FilingRepository } from '../integrations/E2DataIntegration.js';
import { ProcessManagerService } from '../services/ProcessManagerInstance.js';
import { SearchEngineService } from '../services/SearchEngineInstance.js';
import { IndexTaskSection } from '../integrations/E3ProcessIntegration.js';

export class JobController {
  public static async triggerReindex(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const job = await JobRepository.create('REINDEX_SEARCH', {
        triggeredAt: new Date().toISOString(),
        source: req.body?.source || 'api_manual_trigger',
      });

      const sections = await FilingRepository.findAllSectionsForIndex();
      const taskSections: IndexTaskSection[] = sections.map(s => ({
        id: s.id,
        companySymbol: s.company_symbol,
        companyName: s.company_name,
        filingTitle: s.filing_title,
        fiscalYear: s.fiscal_year,
        publicationDate: s.publication_date,
        sectionNumber: s.section_number,
        sectionTitle: s.section_title,
        content: s.content,
        sha256Hash: s.sha256_hash,
      }));

      const processManager = ProcessManagerService.getInstance();
      processManager.dispatchIndexingTask(job.id, taskSections).catch(err => {
        console.error('[E4:Jobs] Background dispatch error:', err);
      });

      SearchEngineService.hydrate().catch(console.error);

      res.status(202).json({
        success: true,
        message: 'Indexing task accepted and dispatched to background worker process.',
        data: {
          jobId: job.id,
          status: 'PENDING',
          totalSections: taskSections.length,
        },
      });
    } catch (err) {
      next(err);
    }
  }

  public static async getJobById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const id = parseInt(req.params.id, 10);
      if (isNaN(id)) {
        res.status(400).json({ error: { message: 'Invalid job ID parameter', status: 400 } });
        return;
      }

      const job = await JobRepository.findById(id);
      if (!job) {
        res.status(404).json({ error: { message: `Job with ID ${id} not found`, status: 404 } });
        return;
      }

      res.json({
        success: true,
        data: job,
      });
    } catch (err) {
      next(err);
    }
  }
}

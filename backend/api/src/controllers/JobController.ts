import { Request, Response, NextFunction } from 'express';
import os from 'node:os';
import { JobRepository, FilingRepository } from '../integrations/E2DataIntegration.js';
import { ProcessManagerService } from '../services/ProcessManagerInstance.js';
import { SearchEngineService } from '../services/SearchEngineInstance.js';
import { IndexTaskSection, runOsSynchronizationDemo } from '../integrations/E3ProcessIntegration.js';

export class JobController {
  public static async triggerReindex(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const job = await JobRepository.create('REINDEX_SEARCH', {
        triggeredAt: new Date().toISOString(),
        source: req.body?.source || 'api_manual_trigger',
      });

      let taskSections: IndexTaskSection[] = [];
      try {
        const sections = await FilingRepository.findAllSectionsForIndex();
        taskSections = sections.map(s => ({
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
      } catch {
        // Fallback to sections already hydrated from MongoDB Atlas or canonical in-memory store
        taskSections = SearchEngineService.getLoadedSections().slice(0, 25);
      }

      if (taskSections.length === 0) {
        taskSections = SearchEngineService.getLoadedSections().slice(0, 25);
      }

      const processManager = ProcessManagerService.getInstance();
      processManager.dispatchIndexingTask(job.id, taskSections).catch(err => {
        console.error('[E4:Jobs] Background dispatch error:', err);
      });

      res.status(202).json({
        success: true,
        message: 'Indexing task accepted and dispatched to background worker process.',
        data: {
          jobId: job.id,
          status: 'PENDING',
          workerPid: processManager.getStatus().pid,
          totalSections: taskSections.length,
        },
      });
    } catch (err) {
      next(err);
    }
  }

  public static async getOsTelemetry(_req: Request, res: Response): Promise<void> {
    const processManager = ProcessManagerService.getInstance();
    const workerStatus = processManager.getStatus();
    const mem = process.memoryUsage();
    const cpu = process.cpuUsage();

    res.json({
      success: true,
      runtime: 'Node.js + Express',
      runtimeVersion: process.version,
      platform: `${os.platform()} ${os.arch()}`,
      cpuCores: os.cpus().length,
      parentPid: process.pid,
      workerProcess: {
        pid: workerStatus.pid,
        status: workerStatus.status,
        ipcChannel: 'Unix Domain Socket (child_process.fork)',
      },
      threadingAndSync: {
        threadModel: 'node:worker_threads + libuv threadpool',
        sharedMemory: 'SharedArrayBuffer + Atomics Futex Mutex',
        primitives: ['Mutex (FIFO)', 'CountingSemaphore (4 permits)', 'BoundedBuffer Queue', 'Typed IPC Pipe'],
      },
      resources: {
        rssMb: Number((mem.rss / (1024 * 1024)).toFixed(2)),
        heapUsedMb: Number((mem.heapUsed / (1024 * 1024)).toFixed(2)),
        cpuUserMs: Math.round(cpu.user / 1000),
        cpuSystemMs: Math.round(cpu.system / 1000),
        uptimeSec: Math.round(process.uptime()),
      },
      timestamp: new Date().toISOString(),
    });
  }

  public static async runSyncDemo(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const threads = Math.min(8, Math.max(2, Number(req.body?.threads) || 4));
      const iterations = Math.min(5000, Math.max(100, Number(req.body?.iterations) || 1000));
      const useMutex = req.body?.useMutex !== false;
      const result = await runOsSynchronizationDemo(threads, iterations, useMutex);
      res.json({
        success: true,
        data: result,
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

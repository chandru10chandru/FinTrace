import { Request, Response } from 'express';
import { checkConnection } from '../integrations/E2DataIntegration.js';
import { SearchEngineService } from '../services/SearchEngineInstance.js';
import { ProcessManagerService } from '../services/ProcessManagerInstance.js';

export class HealthController {
  public static async getHealth(_req: Request, res: Response): Promise<void> {
    const dbConnected = await checkConnection();
    const searchEngine = SearchEngineService.getInstance();
    const searchStats = searchEngine.getStats();
    const processManager = ProcessManagerService.getInstance();
    const workerStatus = processManager.getStatus();

    res.json({
      status: dbConnected ? 'HEALTHY' : 'DEGRADED',
      runtime: 'Node.js + Express',
      runtimeVersion: process.version,
      parentPid: process.pid,
      timestamp: new Date().toISOString(),
      services: {
        database: {
          status: dbConnected ? 'UP' : 'DOWN',
          engine: 'PostgreSQL',
        },
        searchEngine: {
          status: SearchEngineService.isReady() ? 'UP' : 'INITIALIZING',
          totalIndexedSections: searchStats.totalDocuments,
        },
        processWorker: {
          status: workerStatus.status,
          pid: workerStatus.pid,
        },
      },
    });
  }
}

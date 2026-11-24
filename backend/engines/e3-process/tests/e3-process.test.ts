import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { ProcessManager } from '../src/process-manager.js';
import { JobRepository, checkConnection, closePool } from '@fintrace/e2-data';

describe('E3: OS Process Engine (Worker Lifecycle & IPC)', () => {
  let manager: ProcessManager;

  beforeAll(async () => {
    const connected = await checkConnection();
    expect(connected).toBe(true);
    manager = new ProcessManager();
  });

  afterAll(async () => {
    manager.terminate();
    await closePool();
  });

  it('spawns a child worker in an isolated OS process with a unique PID', async () => {
    const worker = manager.ensureWorker();
    expect(worker).toBeDefined();
    expect(worker.pid).toBeDefined();
    expect(worker.pid).toBeGreaterThan(0);
    expect(worker.pid).not.toBe(process.pid);

    const status = manager.getStatus();
    expect(status.pid).toBe(worker.pid);
  });

  it('dispatches an indexing task over IPC and updates job state to COMPLETED', async () => {
    const job = await JobRepository.create('REINDEX_SEARCH', { source: 'test' });
    expect(job.status).toBe('PENDING');

    const testSections = [
      {
        id: 101,
        companySymbol: 'TCS',
        companyName: 'Tata Consultancy Services',
        filingTitle: 'TCS Annual Report FY24',
        fiscalYear: 'FY24',
        publicationDate: '2024-05-15T10:30:00Z',
        sectionNumber: 1,
        sectionTitle: 'Financial Performance',
        content: 'TCS revenue grew 6.8% YoY with strong operating margin of 24.6%.',
        sha256Hash: '0c0f94c1d2fe95fa2865f51779fc110f68bd605d64f4a6fb28bf77409288a24b',
      },
      {
        id: 102,
        companySymbol: 'INFY',
        companyName: 'Infosys Limited',
        filingTitle: 'Infosys Annual Report FY24',
        fiscalYear: 'FY24',
        publicationDate: '2024-05-22T14:00:00Z',
        sectionNumber: 1,
        sectionTitle: 'Operating Cash Flow',
        content: 'Infosys free cash flow reached $2.88 billion with large deal wins.',
        sha256Hash: '54d03c1d5b3e08fbfe74bf9f920fefa025adcb40be0aa9419b646159c5adc6da',
      },
    ];

    await manager.dispatchIndexingTask(job.id, testSections);

    // Wait for the worker to finish processing and send IPC completion
    let completed = false;
    for (let i = 0; i < 20; i++) {
      await new Promise(r => setTimeout(r, 100));
      const current = await JobRepository.findById(job.id);
      if (current?.status === 'COMPLETED') {
        completed = true;
        expect(current.progress).toBe(100);
        expect(current.result).toBeDefined();
        expect(current.result.totalIndexed).toBe(2);
        expect(current.result.workerPid).toBe(manager.getStatus().pid);
        break;
      }
    }

    expect(completed).toBe(true);
  });
});


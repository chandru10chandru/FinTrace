export interface IndexTaskSection {
  id: number;
  companySymbol: string;
  companyName: string;
  filingTitle: string;
  fiscalYear: string;
  publicationDate: string;
  sectionNumber: number;
  sectionTitle: string;
  content: string;
  sha256Hash: string;
}

export type ParentToWorkerMessage =
  | {
      type: 'START_INDEXING';
      jobId: number;
      sections: IndexTaskSection[];
    }
  | {
      type: 'SHUTDOWN';
    };

export type WorkerToParentMessage =
  | {
      type: 'WORKER_READY';
      pid: number;
    }
  | {
      type: 'PROGRESS';
      jobId: number;
      progress: number;
      indexedCount: number;
      totalCount: number;
    }
  | {
      type: 'COMPLETED';
      jobId: number;
      result: {
        totalIndexed: number;
        durationMs: number;
        avgTokensPerDoc: number;
        workerPid: number;
      };
    }
  | {
      type: 'ERROR';
      jobId: number;
      error: string;
    };


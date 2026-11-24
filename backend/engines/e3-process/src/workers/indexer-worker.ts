import { ParentToWorkerMessage, WorkerToParentMessage } from '../ipc.js';
import { InvertedIndex } from '@fintrace/e1-search';

console.log(`[E3:Worker] Child process started with OS PID: ${process.pid}`);

// Announce readiness to parent coordinator
if (process.send) {
  process.send({
    type: 'WORKER_READY',
    pid: process.pid,
  } as WorkerToParentMessage);
}

process.on('message', async (msg: ParentToWorkerMessage) => {
  if (msg.type === 'SHUTDOWN') {
    console.log(`[E3:Worker] PID ${process.pid} received SHUTDOWN. Exiting gracefully.`);
    process.exit(0);
  }

  if (msg.type === 'START_INDEXING') {
    const { jobId, sections } = msg;
    const startTime = Date.now();
    console.log(`[E3:Worker] PID ${process.pid} processing Job #${jobId} with ${sections.length} document sections.`);

    try {
      const index = new InvertedIndex();
      let totalTokens = 0;

      for (let i = 0; i < sections.length; i++) {
        const sec = sections[i];
        const tokens = InvertedIndex.tokenize(sec.content);
        totalTokens += tokens.length;

        index.addDocument({
          id: sec.id,
          companySymbol: sec.companySymbol,
          companyName: sec.companyName,
          filingTitle: sec.filingTitle,
          fiscalYear: sec.fiscalYear,
          publicationDate: sec.publicationDate,
          sectionNumber: sec.sectionNumber,
          sectionTitle: sec.sectionTitle,
          content: sec.content,
          sha256Hash: sec.sha256Hash,
        });

        // Small simulated processing chunk for demonstration of progress
        const progress = Math.round(((i + 1) / sections.length) * 100);

        if (process.send) {
          process.send({
            type: 'PROGRESS',
            jobId,
            progress,
            indexedCount: i + 1,
            totalCount: sections.length,
          } as WorkerToParentMessage);
        }

        // Yield slightly so IPC events can be flushed
        await new Promise(r => setTimeout(r, 20));
      }

      const durationMs = Date.now() - startTime;
      const avgTokensPerDoc = sections.length > 0 ? Math.round(totalTokens / sections.length) : 0;

      if (process.send) {
        process.send({
          type: 'COMPLETED',
          jobId,
          result: {
            totalIndexed: sections.length,
            durationMs,
            avgTokensPerDoc,
            workerPid: process.pid,
          },
        } as WorkerToParentMessage);
      }
    } catch (err: any) {
      console.error(`[E3:Worker] PID ${process.pid} Job #${jobId} error:`, err);
      if (process.send) {
        process.send({
          type: 'ERROR',
          jobId,
          error: err?.message || 'Unknown indexing error',
        } as WorkerToParentMessage);
      }
    }
  }
});


import { fork, ChildProcess } from 'child_process';
import path from 'path';
import { fileURLToPath } from 'url';
import { ParentToWorkerMessage, WorkerToParentMessage, IndexTaskSection } from './ipc.js';
import { JobRepository } from '@fintrace/e2-data';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export type WorkerStatus = 'STARTING' | 'IDLE' | 'BUSY' | 'TERMINATED';

export class ProcessManager {
  private workerProcess: ChildProcess | null = null;
  private workerStatus: WorkerStatus = 'STARTING';
  private currentJobId: number | null = null;
  private workerPath: string;

  constructor(customWorkerPath?: string) {
    // Detect whether running in tsx (TypeScript runtime) or node (compiled dist)
    const isTsx = __filename.endsWith('.ts');
    this.workerPath = customWorkerPath || path.resolve(
      __dirname,
      isTsx ? 'workers/indexer-worker.ts' : 'workers/indexer-worker.js'
    );
  }

  public getStatus() {
    return {
      status: this.workerStatus,
      pid: this.workerProcess?.pid || null,
      currentJobId: this.currentJobId,
      connected: this.workerProcess?.connected || false,
    };
  }

  public ensureWorker(): ChildProcess {
    if (this.workerProcess && this.workerProcess.connected && !this.workerProcess.killed) {
      return this.workerProcess;
    }

    const isTs = this.workerPath.endsWith('.ts');
    const execArgv = isTs ? ['--import', 'tsx'] : [];

    console.log(`[E3:ProcessManager] Spawning isolated worker process: ${this.workerPath}`);
    this.workerProcess = fork(this.workerPath, [], {
      execArgv,
      stdio: ['pipe', 'pipe', 'pipe', 'ipc'],
    });

    this.workerStatus = 'STARTING';

    this.workerProcess.stdout?.on('data', (data) => {
      console.log(`[E3:WorkerStdout] ${data.toString().trim()}`);
    });

    this.workerProcess.stderr?.on('data', (data) => {
      console.error(`[E3:WorkerStderr] ${data.toString().trim()}`);
    });

    this.workerProcess.on('message', async (msg: WorkerToParentMessage) => {
      await this.handleWorkerMessage(msg);
    });

    this.workerProcess.on('error', (err) => {
      console.warn(`[E3:ProcessManager] Worker PID ${this.workerProcess?.pid} error:`, err.message);
    });

    this.workerProcess.on('exit', (code, signal) => {
      console.warn(`[E3:ProcessManager] Worker PID ${this.workerProcess?.pid} exited with code ${code}, signal ${signal}`);
      this.workerStatus = 'TERMINATED';
      this.workerProcess = null;

      if (this.currentJobId) {
        JobRepository.fail(this.currentJobId, `Worker process crashed unexpectedly with code ${code}`);
        this.currentJobId = null;
      }
    });

    return this.workerProcess;
  }

  private async handleWorkerMessage(msg: WorkerToParentMessage): Promise<void> {
    switch (msg.type) {
      case 'WORKER_READY':
        console.log(`[E3:ProcessManager] Worker confirmed ready. PID: ${msg.pid}`);
        this.workerStatus = 'IDLE';
        break;

      case 'PROGRESS':
        if (msg.jobId) {
          await JobRepository.updateProgress(msg.jobId, msg.progress);
        }
        break;

      case 'COMPLETED':
        console.log(`[E3:ProcessManager] Job #${msg.jobId} completed successfully by PID ${msg.result.workerPid}`);
        this.workerStatus = 'IDLE';
        this.currentJobId = null;
        await JobRepository.complete(msg.jobId, msg.result);
        break;

      case 'ERROR':
        console.error(`[E3:ProcessManager] Job #${msg.jobId} reported error:`, msg.error);
        this.workerStatus = 'IDLE';
        this.currentJobId = null;
        await JobRepository.fail(msg.jobId, msg.error);
        break;
    }
  }

  public async dispatchIndexingTask(jobId: number, sections: IndexTaskSection[]): Promise<void> {
    const worker = this.ensureWorker();
    const pid = worker.pid!;

    this.workerStatus = 'BUSY';
    this.currentJobId = jobId;

    await JobRepository.markRunning(jobId, pid);

    const message: ParentToWorkerMessage = {
      type: 'START_INDEXING',
      jobId,
      sections,
    };

    worker.send(message);
  }

  public terminate(): void {
    if (this.workerProcess) {
      console.log(`[E3:ProcessManager] Sending SHUTDOWN to worker PID: ${this.workerProcess.pid}`);
      try {
        if (this.workerProcess.connected) {
          this.workerProcess.send({ type: 'SHUTDOWN' } as ParentToWorkerMessage);
        }
      } catch (err) {
        // Process might already be closed or channel severed
      }
      setTimeout(() => {
        if (this.workerProcess && !this.workerProcess.killed) {
          try {
            this.workerProcess.kill('SIGKILL');
          } catch (_) {}
        }
        this.workerProcess = null;
        this.workerStatus = 'TERMINATED';
      }, 500);
    }
  }
}


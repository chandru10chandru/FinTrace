import { TaskQueue, Task } from './queue.js';
import { ProcessManager } from './process-manager.js';
import { IndexTaskSection } from './ipc.js';
import { CountingSemaphore, Mutex } from './sync.js';

export class ProcessScheduler {
  private queue: TaskQueue<{ jobId: number; sections: IndexTaskSection[] }>;
  private processManager: ProcessManager;
  private mutex = new Mutex();
  private semaphore = new CountingSemaphore(4);
  private isProcessing = false;

  constructor(processManager: ProcessManager) {
    this.processManager = processManager;
    this.queue = new TaskQueue();
  }

  public scheduleIndexingTask(jobId: number, sections: IndexTaskSection[]): void {
    this.queue.enqueue({
      id: jobId,
      type: 'INDEXING',
      payload: { jobId, sections },
      enqueuedAt: Date.now(),
    });
    void this.processNext();
  }

  private async processNext(): Promise<void> {
    if (this.isProcessing || this.queue.isEmpty()) return;

    await this.mutex.runExclusive(async () => {
      if (this.isProcessing || this.queue.isEmpty()) return;
      const task = this.queue.dequeue();
      if (!task) return;

      this.isProcessing = true;
      try {
        await this.semaphore.withPermit(async () => {
          await this.processManager.dispatchIndexingTask(task.payload.jobId, task.payload.sections);
        });
      } catch (err) {
        console.error('[E3:Scheduler] Dispatch error for task', task.id, err);
      } finally {
        this.isProcessing = false;
      }
    }, 'scheduler-dispatch');

    if (!this.queue.isEmpty()) {
      void this.processNext();
    }
  }

  public getQueueSize(): number {
    return this.queue.size();
  }

  public getSyncTelemetry() {
    return {
      queueSize: this.queue.size(),
      isProcessing: this.isProcessing,
      mutex: this.mutex.getState(),
      semaphore: this.semaphore.getState(),
    };
  }
}

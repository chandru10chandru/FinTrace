import { TaskQueue, Task } from './queue.js';
import { ProcessManager } from './process-manager.js';
import { IndexTaskSection } from './ipc.js';

export class ProcessScheduler {
  private queue: TaskQueue<{ jobId: number; sections: IndexTaskSection[] }>;
  private processManager: ProcessManager;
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
    this.processNext();
  }

  private async processNext(): Promise<void> {
    if (this.isProcessing || this.queue.isEmpty()) return;

    const task = this.queue.dequeue();
    if (!task) return;

    this.isProcessing = true;
    try {
      await this.processManager.dispatchIndexingTask(task.payload.jobId, task.payload.sections);
    } catch (err) {
      console.error('[E3:Scheduler] Dispatch error for task', task.id, err);
    } finally {
      this.isProcessing = false;
      if (!this.queue.isEmpty()) {
        this.processNext();
      }
    }
  }

  public getQueueSize(): number {
    return this.queue.size();
  }
}

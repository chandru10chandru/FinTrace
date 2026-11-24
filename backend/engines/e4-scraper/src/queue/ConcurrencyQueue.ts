/**
 * FinTrace Concurrent Scraping Task Queue & Domain Rate Limiter
 * Inspired by Botasaurus & Scrapling concurrency managers
 */

export interface ScrapeTask<T> {
  id: string;
  domain: string;
  priority?: number; // Higher number = higher priority
  execute: () => Promise<T>;
}

export interface QueueMetrics {
  activeWorkers: number;
  pendingTasks: number;
  completedTasks: number;
  failedTasks: number;
  averageExecutionTimeMs: number;
}

export class ConcurrencyQueue {
  private maxConcurrency: number;
  private activeWorkers = 0;
  private queue: Array<{
    task: ScrapeTask<any>;
    resolve: (val: any) => void;
    reject: (err: any) => void;
    enqueuedAt: number;
  }> = [];
  
  private lastRequestTimeByDomain: Map<string, number> = new Map();
  private domainMinDelayMs: number;
  
  private completedCount = 0;
  private failedCount = 0;
  private totalDurationMs = 0;

  constructor(maxConcurrency = 4, domainMinDelayMs = 600) {
    this.maxConcurrency = maxConcurrency;
    this.domainMinDelayMs = domainMinDelayMs;
  }

  public enqueue<T>(task: ScrapeTask<T>): Promise<T> {
    return new Promise<T>((resolve, reject) => {
      this.queue.push({
        task,
        resolve,
        reject,
        enqueuedAt: Date.now(),
      });

      // Sort by priority descending
      this.queue.sort((a, b) => (b.task.priority || 0) - (a.task.priority || 0));

      this.processNext();
    });
  }

  private async processNext(): Promise<void> {
    if (this.activeWorkers >= this.maxConcurrency || this.queue.length === 0) {
      return;
    }

    // Find the next task whose domain rate limit is satisfied
    const now = Date.now();
    let taskIndex = -1;

    for (let i = 0; i < this.queue.length; i++) {
      const item = this.queue[i];
      const lastTime = this.lastRequestTimeByDomain.get(item.task.domain) || 0;
      if (now - lastTime >= this.domainMinDelayMs) {
        taskIndex = i;
        break;
      }
    }

    if (taskIndex === -1) {
      // All pending tasks have active domain cooldowns, schedule wakeup
      setTimeout(() => this.processNext(), 100);
      return;
    }

    const [item] = this.queue.splice(taskIndex, 1);
    this.activeWorkers++;
    this.lastRequestTimeByDomain.set(item.task.domain, Date.now());

    const startTime = Date.now();

    try {
      const result = await item.task.execute();
      const duration = Date.now() - startTime;
      this.completedCount++;
      this.totalDurationMs += duration;
      item.resolve(result);
    } catch (err) {
      this.failedCount++;
      item.reject(err);
    } finally {
      this.activeWorkers--;
      this.processNext();
    }
  }

  public getMetrics(): QueueMetrics {
    return {
      activeWorkers: this.activeWorkers,
      pendingTasks: this.queue.length,
      completedTasks: this.completedCount,
      failedTasks: this.failedCount,
      averageExecutionTimeMs: this.completedCount > 0 ? Math.round(this.totalDurationMs / this.completedCount) : 0,
    };
  }
}

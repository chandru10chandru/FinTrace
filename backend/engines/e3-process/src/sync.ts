/**
 * OS Synchronization Primitives for FinTrace Engine E3:
 * 1. Mutex (Binary Mutual Exclusion Lock with FIFO Wait Queue)
 * 2. CountingSemaphore (P/V bounded permit synchronization)
 * 3. BoundedBuffer (Classic OS Producer-Consumer queue)
 */

export class Mutex {
  private locked = false;
  private waitQueue: Array<() => void> = [];
  private totalAcquisitions = 0;
  private lockHolder: string | null = null;

  public async acquire(owner = 'task'): Promise<void> {
    if (!this.locked) {
      this.locked = true;
      this.lockHolder = owner;
      this.totalAcquisitions++;
      return;
    }

    await new Promise<void>((resolve) => {
      this.waitQueue.push(() => {
        this.locked = true;
        this.lockHolder = owner;
        this.totalAcquisitions++;
        resolve();
      });
    });
  }

  public release(): void {
    const next = this.waitQueue.shift();
    if (next) {
      next();
    } else {
      this.locked = false;
      this.lockHolder = null;
    }
  }

  public async runExclusive<T>(fn: () => Promise<T> | T, owner = 'task'): Promise<T> {
    await this.acquire(owner);
    try {
      return await fn();
    } finally {
      this.release();
    }
  }

  public getState() {
    return {
      locked: this.locked,
      lockHolder: this.lockHolder,
      waitingCount: this.waitQueue.length,
      totalAcquisitions: this.totalAcquisitions,
    };
  }
}

export class CountingSemaphore {
  private permits: number;
  private readonly maxPermits: number;
  private waitQueue: Array<() => void> = [];
  private totalWaits = 0;

  constructor(maxPermits: number, initialPermits?: number) {
    this.maxPermits = Math.max(1, maxPermits);
    this.permits = initialPermits !== undefined ? Math.max(0, Math.min(this.maxPermits, initialPermits)) : this.maxPermits;
  }

  /** P() / down() operation */
  public async wait(): Promise<void> {
    if (this.permits > 0) {
      this.permits -= 1;
      return;
    }

    this.totalWaits++;
    await new Promise<void>((resolve) => {
      this.waitQueue.push(resolve);
    });
  }

  /** V() / up() operation */
  public signal(): void {
    const next = this.waitQueue.shift();
    if (next) {
      next();
    } else if (this.permits < this.maxPermits) {
      this.permits += 1;
    }
  }

  public async withPermit<T>(fn: () => Promise<T> | T): Promise<T> {
    await this.wait();
    try {
      return await fn();
    } finally {
      this.signal();
    }
  }

  public getState() {
    return {
      maxPermits: this.maxPermits,
      availablePermits: this.permits,
      activePermits: this.maxPermits - this.permits,
      waitingCount: this.waitQueue.length,
      totalWaits: this.totalWaits,
    };
  }
}

export class BoundedBuffer<T> {
  private buffer: T[] = [];
  private readonly capacity: number;
  private readonly mutex = new Mutex();
  private readonly emptySlots: CountingSemaphore;
  private readonly filledSlots: CountingSemaphore;

  constructor(capacity = 8) {
    this.capacity = Math.max(1, capacity);
    this.emptySlots = new CountingSemaphore(this.capacity, this.capacity);
    this.filledSlots = new CountingSemaphore(this.capacity, 0);
  }

  public async produce(item: T, producerId = 'producer'): Promise<void> {
    await this.emptySlots.wait();
    await this.mutex.runExclusive(() => {
      this.buffer.push(item);
    }, producerId);
    this.filledSlots.signal();
  }

  public async consume(consumerId = 'consumer'): Promise<T | undefined> {
    await this.filledSlots.wait();
    const item = await this.mutex.runExclusive(() => this.buffer.shift(), consumerId);
    this.emptySlots.signal();
    return item;
  }

  public getStats() {
    return {
      capacity: this.capacity,
      currentSize: this.buffer.length,
      mutex: this.mutex.getState(),
    };
  }
}

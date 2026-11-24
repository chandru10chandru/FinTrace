export interface Task<T = any> {
  id: string | number;
  type: string;
  payload: T;
  enqueuedAt: number;
}

export class TaskQueue<T = any> {
  private queue: Task<T>[] = [];

  public enqueue(task: Task<T>): void {
    this.queue.push(task);
  }

  public dequeue(): Task<T> | undefined {
    return this.queue.shift();
  }

  public size(): number {
    return this.queue.length;
  }

  public isEmpty(): boolean {
    return this.queue.length === 0;
  }

  public peek(): Task<T> | undefined {
    return this.queue[0];
  }

  public clear(): void {
    this.queue = [];
  }
}

import { query } from '../db.js';

export type JobStatus = 'PENDING' | 'RUNNING' | 'COMPLETED' | 'FAILED';

export interface BackgroundJob {
  id: number;
  job_type: string;
  status: JobStatus;
  progress: number;
  payload: any;
  result: any;
  error_message: string | null;
  worker_pid: number | null;
  started_at: string | null;
  completed_at: string | null;
  created_at: string;
}

export class JobRepository {
  private static memoryJobs = new Map<number, BackgroundJob>();
  private static nextMemoryId = 1000;

  public static async create(jobType: string, payload: any = {}): Promise<BackgroundJob> {
    try {
      const sql = `
        INSERT INTO background_jobs (job_type, status, progress, payload)
        VALUES ($1, 'PENDING', 0, $2)
        RETURNING *
      `;
      const res = await query<BackgroundJob>(sql, [jobType, JSON.stringify(payload)]);
      return res.rows[0];
    } catch {
      const id = this.nextMemoryId++;
      const job: BackgroundJob = {
        id,
        job_type: jobType,
        status: 'PENDING',
        progress: 0,
        payload,
        result: null,
        error_message: null,
        worker_pid: null,
        started_at: null,
        completed_at: null,
        created_at: new Date().toISOString(),
      };
      this.memoryJobs.set(id, job);
      return job;
    }
  }

  public static async findById(id: number): Promise<BackgroundJob | null> {
    if (this.memoryJobs.has(id)) {
      return this.memoryJobs.get(id) || null;
    }
    try {
      const sql = 'SELECT * FROM background_jobs WHERE id = $1';
      const res = await query<BackgroundJob>(sql, [id]);
      return res.rows[0] || null;
    } catch {
      return this.memoryJobs.get(id) || null;
    }
  }

  public static async markRunning(id: number, workerPid: number): Promise<void> {
    const mem = this.memoryJobs.get(id);
    if (mem) {
      mem.status = 'RUNNING';
      mem.worker_pid = workerPid;
      mem.started_at = new Date().toISOString();
      return;
    }
    try {
      const sql = `
        UPDATE background_jobs 
        SET status = 'RUNNING', worker_pid = $2, started_at = CURRENT_TIMESTAMP
        WHERE id = $1
      `;
      await query(sql, [id, workerPid]);
    } catch {}
  }

  public static async updateProgress(id: number, progress: number): Promise<void> {
    const mem = this.memoryJobs.get(id);
    if (mem) {
      mem.progress = progress;
      return;
    }
    try {
      const sql = `
        UPDATE background_jobs 
        SET progress = $2
        WHERE id = $1
      `;
      await query(sql, [id, progress]);
    } catch {}
  }

  public static async complete(id: number, result: any = {}): Promise<void> {
    const mem = this.memoryJobs.get(id);
    if (mem) {
      mem.status = 'COMPLETED';
      mem.progress = 100;
      mem.result = result;
      mem.completed_at = new Date().toISOString();
      return;
    }
    try {
      const sql = `
        UPDATE background_jobs 
        SET status = 'COMPLETED', progress = 100, result = $2, completed_at = CURRENT_TIMESTAMP
        WHERE id = $1
      `;
      await query(sql, [id, JSON.stringify(result)]);
    } catch {}
  }

  public static async fail(id: number, errorMessage: string): Promise<void> {
    const mem = this.memoryJobs.get(id);
    if (mem) {
      mem.status = 'FAILED';
      mem.error_message = errorMessage;
      mem.completed_at = new Date().toISOString();
      return;
    }
    try {
      const sql = `
        UPDATE background_jobs 
        SET status = 'FAILED', error_message = $2, completed_at = CURRENT_TIMESTAMP
        WHERE id = $1
      `;
      await query(sql, [id, errorMessage]);
    } catch {}
  }
}


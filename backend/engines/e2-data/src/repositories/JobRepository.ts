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
  public static async create(jobType: string, payload: any = {}): Promise<BackgroundJob> {
    const sql = `
      INSERT INTO background_jobs (job_type, status, progress, payload)
      VALUES ($1, 'PENDING', 0, $2)
      RETURNING *
    `;
    const res = await query<BackgroundJob>(sql, [jobType, JSON.stringify(payload)]);
    return res.rows[0];
  }

  public static async findById(id: number): Promise<BackgroundJob | null> {
    const sql = 'SELECT * FROM background_jobs WHERE id = $1';
    const res = await query<BackgroundJob>(sql, [id]);
    return res.rows[0] || null;
  }

  public static async markRunning(id: number, workerPid: number): Promise<void> {
    const sql = `
      UPDATE background_jobs 
      SET status = 'RUNNING', worker_pid = $2, started_at = CURRENT_TIMESTAMP
      WHERE id = $1
    `;
    await query(sql, [id, workerPid]);
  }

  public static async updateProgress(id: number, progress: number): Promise<void> {
    const sql = `
      UPDATE background_jobs 
      SET progress = $2
      WHERE id = $1
    `;
    await query(sql, [id, progress]);
  }

  public static async complete(id: number, result: any = {}): Promise<void> {
    const sql = `
      UPDATE background_jobs 
      SET status = 'COMPLETED', progress = 100, result = $2, completed_at = CURRENT_TIMESTAMP
      WHERE id = $1
    `;
    await query(sql, [id, JSON.stringify(result)]);
  }

  public static async fail(id: number, errorMessage: string): Promise<void> {
    const sql = `
      UPDATE background_jobs 
      SET status = 'FAILED', error_message = $2, completed_at = CURRENT_TIMESTAMP
      WHERE id = $1
    `;
    await query(sql, [id, errorMessage]);
  }
}


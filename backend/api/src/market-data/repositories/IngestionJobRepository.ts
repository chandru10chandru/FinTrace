import { query } from '@fintrace/e2-data';
import { IngestionJobRecord } from '../contracts/MarketDataTypes.js';

export class IngestionJobRepository {
  private static inMemoryJobs: IngestionJobRecord[] = [];

  public static async createJob(job: Partial<IngestionJobRecord>): Promise<IngestionJobRecord> {
    const newJob: IngestionJobRecord = {
      id: this.inMemoryJobs.length + 1,
      jobType: job.jobType || 'INSTRUMENT_SYNC',
      provider: job.provider || 'UPSTOX',
      dataset: job.dataset || 'INSTRUMENT_MASTER',
      status: 'RUNNING',
      startedAt: new Date().toISOString(),
      fetchedRecords: job.fetchedRecords || 0,
      insertedRecords: job.insertedRecords || 0,
      rejectedRecords: job.rejectedRecords || 0,
      errorMessage: null,
      checksum: job.checksum || null,
      metadata: job.metadata || {},
    };

    try {
      const sql = `
        INSERT INTO ingestion_jobs (job_type, provider, dataset, status, started_at, fetched_records, inserted_records, rejected_records, checksum, metadata)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
        RETURNING *;
      `;
      const params = [
        newJob.jobType,
        newJob.provider,
        newJob.dataset,
        newJob.status,
        newJob.startedAt,
        newJob.fetchedRecords,
        newJob.insertedRecords,
        newJob.rejectedRecords,
        newJob.checksum,
        JSON.stringify(newJob.metadata),
      ];
      const res = await query(sql, params);
      if (res.rows && res.rows.length > 0) {
        newJob.id = res.rows[0].id;
      }
    } catch {}

    this.inMemoryJobs.unshift(newJob);
    return newJob;
  }

  public static async completeJob(id: number, stats: { fetched: number; inserted: number; rejected: number; checksum?: string }): Promise<void> {
    const completedAt = new Date().toISOString();
    try {
      const sql = `
        UPDATE ingestion_jobs
        SET status = 'COMPLETED', completed_at = $1, fetched_records = $2, inserted_records = $3, rejected_records = $4, checksum = COALESCE($5, checksum)
        WHERE id = $6;
      `;
      await query(sql, [completedAt, stats.fetched, stats.inserted, stats.rejected, stats.checksum || null, id]);
    } catch {}

    const job = this.inMemoryJobs.find(j => j.id === id);
    if (job) {
      job.status = 'COMPLETED';
      job.completedAt = completedAt;
      job.fetchedRecords = stats.fetched;
      job.insertedRecords = stats.inserted;
      job.rejectedRecords = stats.rejected;
      if (stats.checksum) job.checksum = stats.checksum;
    }
  }

  public static async failJob(id: number, error: string): Promise<void> {
    const completedAt = new Date().toISOString();
    try {
      await query('UPDATE ingestion_jobs SET status = $1, completed_at = $2, error_message = $3 WHERE id = $4', ['FAILED', completedAt, error, id]);
    } catch {}

    const job = this.inMemoryJobs.find(j => j.id === id);
    if (job) {
      job.status = 'FAILED';
      job.completedAt = completedAt;
      job.errorMessage = error;
    }
  }

  public static async findRecentJobs(limit = 20): Promise<IngestionJobRecord[]> {
    try {
      const res = await query('SELECT * FROM ingestion_jobs ORDER BY id DESC LIMIT $1', [limit]);
      if (res.rows && res.rows.length > 0) {
        return res.rows.map(r => ({
          id: r.id,
          jobType: r.job_type,
          provider: r.provider,
          dataset: r.dataset,
          status: r.status,
          startedAt: r.started_at,
          completedAt: r.completed_at,
          fetchedRecords: r.fetched_records,
          insertedRecords: r.inserted_records,
          rejectedRecords: r.rejected_records,
          errorMessage: r.error_message,
          checksum: r.checksum,
          metadata: r.metadata,
        }));
      }
    } catch {}

    return this.inMemoryJobs.slice(0, limit);
  }
}

import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { SearchEngineService } from '../src/services/SearchEngineInstance.js';
import { ProcessManagerService } from '../src/services/ProcessManagerInstance.js';
import { checkConnection, closePool } from '@fintrace/e2-data';

describe('E4: Web API Layer Integration Tests', () => {
  const app = createApp();

  beforeAll(async () => {
    const connected = await checkConnection();
    expect(connected).toBe(true);
    await SearchEngineService.hydrate();
  });

  afterAll(async () => {
    ProcessManagerService.getInstance().terminate();
    await closePool();
  });

  it('GET /api/health returns HEALTHY status', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('HEALTHY');
    expect(res.body.services.database.status).toBe('UP');
    expect(res.body.services.searchEngine.totalIndexedSections).toBeGreaterThanOrEqual(10);
  });

  it('GET /api/companies returns list of Indian listed companies', async () => {
    const res = await request(app).get('/api/companies');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.count).toBeGreaterThanOrEqual(3);
    const symbols = res.body.data.map((c: any) => c.symbol);
    expect(symbols).toContain('TCS');
    expect(symbols).toContain('INFY');
    expect(symbols).toContain('RELIANCE');
  });

  it('POST /api/search retrieves BM25-ranked filing sections', async () => {
    const res = await request(app)
      .post('/api/search')
      .send({ query: 'revenue margin' });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.count).toBeGreaterThan(0);
    expect(res.body.data[0].score).toBeGreaterThan(0);
    expect(res.body.data[0].snippet).toBeDefined();
    expect(res.body.data[0].sha256Hash).toBeDefined();
  });

  it('POST /api/search applies company filter', async () => {
    const res = await request(app)
      .post('/api/search')
      .send({ query: 'revenue', companySymbol: 'TCS' });

    expect(res.status).toBe(200);
    expect(res.body.data.length).toBeGreaterThan(0);
    for (const item of res.body.data) {
      expect(item.companySymbol).toBe('TCS');
    }
  });

  it('POST /api/jobs/reindex dispatches task to isolated worker and returns 202', async () => {
    const res = await request(app)
      .post('/api/jobs/reindex')
      .send({ source: 'test_suite' });

    expect(res.status).toBe(202);
    expect(res.body.success).toBe(true);
    expect(res.body.data.jobId).toBeDefined();

    const jobId = res.body.data.jobId;

    // Check status via GET /api/jobs/:id
    let finished = false;
    for (let i = 0; i < 20; i++) {
      await new Promise(r => setTimeout(r, 100));
      const jobRes = await request(app).get(`/api/jobs/${jobId}`);
      if (jobRes.body.data.status === 'COMPLETED') {
        finished = true;
        expect(jobRes.body.data.progress).toBe(100);
        expect(jobRes.body.data.worker_pid).toBeDefined();
        break;
      }
    }
    expect(finished).toBe(true);
  });
});


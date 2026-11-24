import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { checkConnection, closePool } from '../src/db.js';
import { runMigrations } from '../src/migrate.js';
import { runSeeds } from '../src/seed.js';
import { CompanyRepository } from '../src/repositories/CompanyRepository.js';
import { FilingRepository } from '../src/repositories/FilingRepository.js';
import { JobRepository } from '../src/repositories/JobRepository.js';

describe('E2: DBMS Engine (Data Management & Persistence)', () => {
  beforeAll(async () => {
    const connected = await checkConnection();
    expect(connected).toBe(true);
    await runMigrations();
    await runSeeds();
  });

  afterAll(async () => {
    await closePool();
  });

  it('verifies connection to PostgreSQL database', async () => {
    const connected = await checkConnection();
    expect(connected).toBe(true);
  });

  it('retrieves seeded Indian listed companies', async () => {
    const companies = await CompanyRepository.findAll();
    expect(companies.length).toBeGreaterThanOrEqual(3);

    const symbols = companies.map(c => c.symbol);
    expect(symbols).toContain('TCS');
    expect(symbols).toContain('INFY');
    expect(symbols).toContain('RELIANCE');
  });

  it('retrieves seeded filing sections for indexing with SHA-256 hashes', async () => {
    const sections = await FilingRepository.findAllSectionsForIndex();
    expect(sections.length).toBe(10);

    for (const section of sections) {
      expect(section.sha256_hash).toHaveLength(64);
      expect(section.content.length).toBeGreaterThan(10);
      expect(section.company_symbol).toBeTruthy();
      expect(section.fiscal_year).toBeTruthy();
    }
  });

  it('creates, updates progress, and completes a background job', async () => {
    const job = await JobRepository.create('REINDEX_SEARCH', { trigger: 'test' });
    expect(job.id).toBeDefined();
    expect(job.status).toBe('PENDING');

    await JobRepository.markRunning(job.id, 12345);
    const running = await JobRepository.findById(job.id);
    expect(running?.status).toBe('RUNNING');
    expect(running?.worker_pid).toBe(12345);

    await JobRepository.updateProgress(job.id, 50);
    const inProgress = await JobRepository.findById(job.id);
    expect(inProgress?.progress).toBe(50);

    await JobRepository.complete(job.id, { indexedSections: 10 });
    const completed = await JobRepository.findById(job.id);
    expect(completed?.status).toBe('COMPLETED');
    expect(completed?.progress).toBe(100);
    expect(completed?.result).toEqual({ indexedSections: 10 });
  });
});


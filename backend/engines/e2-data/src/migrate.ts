import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { query, closePool, checkConnection } from './db.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export async function runMigrations(): Promise<void> {
  const isConnected = await checkConnection();
  if (!isConnected) {
    throw new Error('Cannot connect to PostgreSQL. Please ensure the database container is running.');
  }

  const migrationsDir = path.resolve(__dirname, '../database/migrations');
  const files = fs.readdirSync(migrationsDir).filter(f => f.endsWith('.sql')).sort();

  console.log('[E2:migrate] Starting database migrations...');
  for (const file of files) {
    const fullPath = path.join(migrationsDir, file);
    console.log(`[E2:migrate] Applying migration: ${file}`);
    const sql = fs.readFileSync(fullPath, 'utf8');
    await query(sql);
    console.log(`[E2:migrate] Applied: ${file}`);
  }
  console.log('[E2:migrate] All migrations applied successfully.');
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  runMigrations()
    .then(() => closePool())
    .catch((err) => {
      console.error('[E2:migrate] Failed:', err);
      process.exit(1);
    });
}


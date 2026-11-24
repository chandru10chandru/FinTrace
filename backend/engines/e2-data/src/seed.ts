import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { query, closePool, checkConnection } from './db.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export async function runSeeds(): Promise<void> {
  const isConnected = await checkConnection();
  if (!isConnected) {
    throw new Error('Cannot connect to PostgreSQL. Please ensure the database container is running.');
  }

  const seedsDir = path.resolve(__dirname, '../database/seeds');
  const files = fs.readdirSync(seedsDir).filter(f => f.endsWith('.sql')).sort();

  console.log('[E2:seed] Starting database seeds...');
  for (const file of files) {
    const fullPath = path.join(seedsDir, file);
    console.log(`[E2:seed] Applying seed: ${file}`);
    const sql = fs.readFileSync(fullPath, 'utf8');
    await query(sql);
    console.log(`[E2:seed] Applied: ${file}`);
  }
  console.log('[E2:seed] All seeds executed successfully.');
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  runSeeds()
    .then(() => closePool())
    .catch((err) => {
      console.error('[E2:seed] Failed:', err);
      process.exit(1);
    });
}


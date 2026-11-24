import pg from 'pg';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables from workspace root or current directory
dotenv.config({ path: path.resolve(__dirname, '../../../.env') });
dotenv.config();

const { Pool } = pg;

export interface DatabaseConfig {
  connectionString?: string;
  host?: string;
  port?: number;
  user?: string;
  password?: string;
  database?: string;
}

const config: DatabaseConfig = {
  connectionString: process.env.DATABASE_URL || 'postgres://fintrace:fintrace_secret@localhost:5432/fintrace_db',
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432', 10),
  user: process.env.DB_USER || 'fintrace',
  password: process.env.DB_PASSWORD || 'fintrace_secret',
  database: process.env.DB_NAME || 'fintrace_db',
};

export const pool = new Pool({
  connectionString: config.connectionString,
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 5000,
});

export async function query<T extends pg.QueryResultRow = any>(
  text: string,
  params?: any[]
): Promise<pg.QueryResult<T>> {
  const start = Date.now();
  const res = await pool.query<T>(text, params);
  const duration = Date.now() - start;
  if (process.env.NODE_ENV === 'development' && duration > 100) {
    console.log('[E2:db] Slow query', { text, duration, rows: res.rowCount });
  }
  return res;
}

export async function checkConnection(): Promise<boolean> {
  try {
    const res = await pool.query('SELECT 1 as connected');
    return res.rows[0]?.connected === 1;
  } catch (err) {
    return false;
  }
}

export async function closePool(): Promise<void> {
  await pool.end();
}


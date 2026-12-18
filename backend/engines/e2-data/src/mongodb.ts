import { MongoClient, Db, Collection, ServerApiVersion } from 'mongodb';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Ensure .env is loaded from workspace root or current working directory
dotenv.config({ path: path.resolve(__dirname, '../../../../.env') });
dotenv.config({ path: path.resolve(__dirname, '../../../.env') });
dotenv.config();

const DEFAULT_DB_NAME = 'fintrace_db';
const MONGODB_URI = process.env.MONGODB_URI || '';

let clientInstance: MongoClient | null = null;
let dbInstance: Db | null = null;
let connectionPromise: Promise<Db> | null = null;

export interface MongoCompany {
  id: number;
  symbol: string;
  name: string;
  sector: string;
  industry: string;
  isin: string;
  cin?: string;
  listing_date?: string;
  series?: string;
  face_value?: string;
  filingCount?: number;
  marketCapCr?: number;
  currentPrice?: number;
  updatedAt?: Date;
}

export interface MongoFiling {
  filingId: number | string;
  companySymbol: string;
  companyName: string;
  filingType: 'ANNUAL_REPORT' | 'QUARTERLY_RESULTS' | 'INVESTOR_PRESENTATION' | 'BOARD_MEETING_OUTCOME' | 'SHAREHOLDING_PATTERN' | 'TRANSCRIPT_EARNINGS_CALL' | string;
  title: string;
  fiscalYear: string;
  quarter?: 'Q1' | 'Q2' | 'Q3' | 'Q4' | null;
  periodLabel?: string;
  publicationDate: string;
  sourceUrl?: string;
  sha256Hash: string;
  verified: boolean;
  sectionsCount?: number;
  createdAt?: Date;
}

export interface MongoFilingSection {
  id?: number | string;
  filingId: number | string;
  companySymbol: string;
  fiscalYear: string;
  quarter?: string | null;
  sectionNumber: number;
  sectionTitle: string;
  content: string;
  wordCount: number;
  sha256Hash: string;
  verified: boolean;
  tags?: string[];
}

export interface MongoQuarterlyFundamental {
  companySymbol: string;
  period: string; // e.g. "Q4 FY24"
  fiscalYear: string;
  quarter: 'Q1' | 'Q2' | 'Q3' | 'Q4';
  periodEnd: string; // "2024-03-31"
  revenueCr: number;
  expensesCr: number;
  operatingProfitCr: number;
  opmPercent: number;
  otherIncomeCr: number;
  interestCr: number;
  depreciationCr: number;
  profitBeforeTaxCr: number;
  taxPercent: number;
  netProfitCr: number;
  eps: number;
  yoyRevenueGrowthPercent?: number;
  yoyPatGrowthPercent?: number;
  audited: boolean;
  source?: string;
}

export interface MongoCorporateAction {
  companySymbol: string;
  actionType: 'DIVIDEND' | 'BONUS' | 'SPLIT' | 'BUYBACK' | 'RIGHTS';
  announcementDate: string;
  exDate: string;
  recordDate: string;
  value?: number;
  ratio?: string;
  sourceReference: string;
}

export interface MongoMarketQuote {
  symbol: string;
  companyName: string;
  exchange: string;
  ltp: number;
  change: number;
  changePercent: number;
  high: number;
  low: number;
  volume: number;
  previousClose: number;
  updatedAt: Date;
}

/**
 * Connect to MongoDB Atlas and return the shared Database instance.
 */
export async function getMongoDb(databaseName: string = DEFAULT_DB_NAME): Promise<Db> {
  if (dbInstance) {
    return dbInstance;
  }

  if (connectionPromise) {
    return connectionPromise;
  }

  connectionPromise = (async () => {
    if (!MONGODB_URI) {
      throw new Error('MONGODB_URI is not configured in environment variables');
    }

    const client = new MongoClient(MONGODB_URI, {
      serverApi: {
        version: ServerApiVersion.v1,
        strict: false,
        deprecationErrors: true,
      },
      maxPoolSize: 20,
      minPoolSize: 2,
      serverSelectionTimeoutMS: 8000,
      connectTimeoutMS: 10000,
    });

    await client.connect();
    clientInstance = client;
    dbInstance = client.db(databaseName);
    console.log(`[E2:MongoDB] Connected successfully to Atlas database '${databaseName}'`);
    return dbInstance;
  })();

  try {
    return await connectionPromise;
  } catch (err) {
    connectionPromise = null;
    dbInstance = null;
    clientInstance = null;
    throw err;
  }
}

/**
 * Returns the underlying MongoClient instance.
 */
export async function getMongoClient(): Promise<MongoClient> {
  if (!clientInstance) {
    await getMongoDb();
  }
  return clientInstance!;
}

/**
 * Closes the MongoDB connection pool.
 */
export async function closeMongoConnection(): Promise<void> {
  if (clientInstance) {
    await clientInstance.close();
    clientInstance = null;
    dbInstance = null;
    connectionPromise = null;
    console.log('[E2:MongoDB] Connection closed.');
  }
}

/**
 * Health check for MongoDB connection and collection counts.
 */
export async function checkMongoConnection(): Promise<{
  connected: boolean;
  database?: string;
  collections?: Record<string, number>;
  latencyMs?: number;
  error?: string;
}> {
  const start = Date.now();
  try {
    const db = await getMongoDb();
    await db.command({ ping: 1 });
    const latencyMs = Date.now() - start;

    const collectionsList = await db.listCollections().toArray();
    const counts: Record<string, number> = {};

    for (const col of collectionsList) {
      try {
        counts[col.name] = await db.collection(col.name).estimatedDocumentCount();
      } catch {
        counts[col.name] = 0;
      }
    }

    return {
      connected: true,
      database: db.databaseName,
      collections: counts,
      latencyMs,
    };
  } catch (err: any) {
    return {
      connected: false,
      latencyMs: Date.now() - start,
      error: err.message,
    };
  }
}

// ============================================================================
// Typed Collection Accessors
// ============================================================================

export async function getCompaniesCollection(): Promise<Collection<MongoCompany>> {
  const db = await getMongoDb();
  return db.collection<MongoCompany>('companies');
}

export async function getFilingsCollection(): Promise<Collection<MongoFiling>> {
  const db = await getMongoDb();
  return db.collection<MongoFiling>('filings');
}

export async function getFilingSectionsCollection(): Promise<Collection<MongoFilingSection>> {
  const db = await getMongoDb();
  return db.collection<MongoFilingSection>('filing_sections');
}

export async function getQuartersCollection(): Promise<Collection<MongoQuarterlyFundamental>> {
  const db = await getMongoDb();
  return db.collection<MongoQuarterlyFundamental>('quarterly_fundamentals');
}

export async function getCorporateActionsCollection(): Promise<Collection<MongoCorporateAction>> {
  const db = await getMongoDb();
  return db.collection<MongoCorporateAction>('corporate_actions');
}

export async function getMarketQuotesCollection(): Promise<Collection<MongoMarketQuote>> {
  const db = await getMongoDb();
  return db.collection<MongoMarketQuote>('market_quotes');
}

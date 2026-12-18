import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { createApp } from './app.js';
import { SearchEngineService } from './services/SearchEngineInstance.js';
import { ProcessManagerService } from './services/ProcessManagerInstance.js';
import { checkConnection } from '@fintrace/e2-data';
import { LiveFeedManager, MarketWebSocketServer } from './market-data/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '../../../.env') });
dotenv.config();

const port = process.env.PORT || 3001;
const app = createApp();

async function startServer() {
  console.log('[E4:Server] Checking database connection...');
  const isConnected = await checkConnection();
  if (isConnected) {
    console.log('[E4:Server] Connected to PostgreSQL successfully.');
  } else {
    console.warn('[E4:Server] PostgreSQL is not reachable. Operating in dual-mode with MongoDB Atlas & in-memory store.');
  }

  try {
    const indexedCount = await SearchEngineService.hydrate();
    console.log(`[E4:Server] E1 Inverted Index active with ${indexedCount} searchable filing sections.`);
  } catch (err) {
    console.warn('[E4:Server] Could not hydrate index on boot:', err);
  }

  // Pre-spawn isolated background worker
  const processManager = ProcessManagerService.getInstance();
  processManager.ensureWorker();

  // Initialize market data live feed
  try {
    await LiveFeedManager.getInstance().start();
  } catch (err) {
    console.warn('[E4:Server] Market data live feed init warning:', err);
  }

  const server = app.listen(port, () => {
    console.log(`[E4:Server] FinTrace API server running at http://localhost:${port}`);
    try {
      MarketWebSocketServer.getInstance().attach(server);
    } catch (wsErr) {
      console.warn('[E4:Server] Market WebSocket server attach warning:', wsErr);
    }
  });

  const shutdown = () => {
    console.log('[E4:Server] Gracefully shutting down...');
    LiveFeedManager.getInstance().stop();
    MarketWebSocketServer.getInstance().close();
    processManager.terminate();
    server.close(() => {
      console.log('[E4:Server] Closed HTTP server.');
      process.exit(0);
    });
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

startServer().catch(err => {
  console.error('[E4:Server] Fatal startup error:', err);
  process.exit(1);
});


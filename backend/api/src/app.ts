import express, { Express } from 'express';
import cors from 'cors';
import { healthRouter } from './routes/health.js';
import { companiesRouter } from './routes/companies.js';
import { searchRouter } from './routes/search.js';
import { jobsRouter } from './routes/jobs.js';
import { marketRouter } from './market-data/index.js';
import { mongoRouter } from './routes/mongo.js';
import { errorHandler } from './middleware/errorHandler.js';

export function createApp(): Express {
  const app = express();

  app.use(cors());
  app.use(express.json());

  // API Route Registration
  app.use('/api', healthRouter);
  app.use('/api', companiesRouter);
  app.use('/api', searchRouter);
  app.use('/api', jobsRouter);
  app.use('/api', marketRouter);
  app.use('/api', mongoRouter);

  // Centralized Error Handling
  app.use(errorHandler);

  return app;
}


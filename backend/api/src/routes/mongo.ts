import { Router } from 'express';
import { MongoController } from '../controllers/MongoController.js';

export const mongoRouter = Router();

// MongoDB status & health
mongoRouter.get('/mongo/status', MongoController.getStatus);

// Filings and disclosures
mongoRouter.get('/mongo/filings', MongoController.getFilings);

// 8-Quarter financial fundamentals
mongoRouter.get('/mongo/quarters/:symbol', MongoController.getQuarters);

// Filing sections and disclosures
mongoRouter.get('/mongo/sections/:symbol', MongoController.getSections);

// Companies universe
mongoRouter.get('/mongo/companies', MongoController.getCompanies);

// Seed on-demand
mongoRouter.post('/mongo/seed', MongoController.seed);

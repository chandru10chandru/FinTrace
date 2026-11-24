import { Router } from 'express';
import { SearchController } from '../controllers/SearchController.js';

export const searchRouter = Router();

searchRouter.post('/search', SearchController.executeSearch);
searchRouter.post('/search/report', SearchController.generateReport);

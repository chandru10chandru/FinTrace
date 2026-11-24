import { Router } from 'express';
import { HealthController } from '../controllers/HealthController.js';

export const healthRouter = Router();

healthRouter.get('/health', HealthController.getHealth);

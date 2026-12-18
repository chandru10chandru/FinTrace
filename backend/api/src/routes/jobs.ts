import { Router } from 'express';
import { JobController } from '../controllers/JobController.js';

export const jobsRouter = Router();

jobsRouter.post('/jobs/reindex', JobController.triggerReindex);
jobsRouter.get('/jobs/:id', JobController.getJobById);
jobsRouter.get('/os/telemetry', JobController.getOsTelemetry);
jobsRouter.post('/os/sync-demo', JobController.runSyncDemo);

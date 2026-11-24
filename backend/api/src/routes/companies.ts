import { Router } from 'express';
import { CompanyController } from '../controllers/CompanyController.js';

export const companiesRouter = Router();

companiesRouter.get('/companies', CompanyController.getCompanies);
companiesRouter.get('/companies/:symbol', CompanyController.getCompanyBySymbol);

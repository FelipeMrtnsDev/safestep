import { Router } from 'express';
import { BillingController } from '../controllers/BillingController.js';
import { authMiddleware } from '../middlewares/authMiddleware.js';
const billingRouter = Router();
const billingController = new BillingController();
// A rota para obter detalhes da faturação deve ser protegida
// e só acessível por utilizadores logados.
billingRouter.get('/', authMiddleware, billingController.getDetails);
export { billingRouter };

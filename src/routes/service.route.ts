import { Router } from 'express';
import { ServiceController } from '../controllers/ServiceController.js';
import { authMiddleware } from '../middlewares/authMiddleware.js'; // Supondo que você tenha este middleware

const serviceRouter = Router();
const serviceController = new ServiceController();

serviceRouter.post(
  '/',
  authMiddleware,
  serviceController.create
);

serviceRouter.put(
  '/:id',
  authMiddleware,
  serviceController.update
);

serviceRouter.delete(
  '/:id',
  authMiddleware,
  serviceController.delete
);

serviceRouter.get(
  '/provider/:providerId',
  serviceController.getByProvider
);

export { serviceRouter };

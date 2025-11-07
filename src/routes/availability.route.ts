import { Router } from 'express';
import { AvailabilityController } from '../controllers/AvailabilityController.js';
import { authMiddleware } from '../middlewares/authMiddleware.js'; 

const availabilityRouter = Router();
const availabilityController = new AvailabilityController();

availabilityRouter.post(
  '/',
  authMiddleware,
  availabilityController.create
);

availabilityRouter.get(
  '/',
  authMiddleware,
  availabilityController.getMyAvailabilities
);

availabilityRouter.get(
  '/provider/:providerId',
  availabilityController.getByProvider
);

availabilityRouter.delete(
  '/:id',
  authMiddleware,
  availabilityController.delete
);

export { availabilityRouter };

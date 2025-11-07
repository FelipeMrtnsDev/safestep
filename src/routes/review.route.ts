import { Router } from 'express';
import { ReviewController } from '../controllers/ReviewController.js';
import { authMiddleware } from '../middlewares/authMiddleware.js';

const reviewRouter = Router();
const reviewController = new ReviewController();

reviewRouter.post(
  '/',
  authMiddleware,
  reviewController.create
);

reviewRouter.get(
  '/provider/:providerId',
  reviewController.getByProvider
);

export { reviewRouter };

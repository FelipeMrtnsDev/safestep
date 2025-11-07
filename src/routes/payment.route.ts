import { Router } from 'express';
import { PaymentController } from '../controllers/PaymentController';
import { PaymentService } from '../services/PaymentService';
import { authMiddleware } from '../middlewares/authMiddleware'; 
const paymentRouter = Router();

const paymentService = new PaymentService();
const paymentController = new PaymentController(paymentService);

paymentRouter.post(
  '/register-and-checkout',
  (req, res) => paymentController.createRegistrationSession(req, res)
);

paymentRouter.post(
  '/create-checkout',
  authMiddleware,
  (req, res) => paymentController.createCheckoutSessionForExistingUser(req, res)
);


export { paymentRouter };
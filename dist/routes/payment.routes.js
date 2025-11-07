import { Router } from 'express';
import { PaymentController } from '../controllers/PaymentController.js';
import { authMiddleware } from '../middlewares/authMiddleware.js';
const paymentRouter = Router();
const paymentController_routes = new PaymentController();
paymentRouter.post('/create-registration-session', paymentController_routes.createRegistrationSession);
paymentRouter.post('/create-checkout-session', authMiddleware, paymentController_routes.createCheckoutSession);
export { paymentRouter };

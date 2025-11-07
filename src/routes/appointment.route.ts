import { Router } from 'express';
import { AppointmentController } from '../controllers/AppointmentController.js';
import { authMiddleware } from '../middlewares/authMiddleware.js';

const appointmentRouter = Router();
const appointmentController = new AppointmentController();

appointmentRouter.post(
  '/',
  authMiddleware,
  appointmentController.create
);

appointmentRouter.patch(
  '/:id/confirm',
  authMiddleware,
  appointmentController.confirm
);

appointmentRouter.patch(
  '/:id/reject',
  authMiddleware,
  appointmentController.reject
);

appointmentRouter.patch(
  '/:id/check-in',
  authMiddleware,
  appointmentController.checkIn
);

export { appointmentRouter };

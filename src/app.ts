import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import passport from 'passport';
import { PaymentController } from './controllers/PaymentController';
import { PaymentService } from './services/PaymentService';
import { paymentRouter } from './routes/payment.route';
import { authRouter } from './routes/auth.routes';
import { userRouter } from './routes/user.routes';
import { availabilityRouter } from './routes/availability.route';
import { reviewRouter } from './routes/review.route';
import { serviceRouter } from './routes/service.route';
import { appointmentRouter } from './routes/appointment.route';

const app = express();
const paymentService = new PaymentService();
const paymentController = new PaymentController(paymentService);

app.post(
  '/api/payment/webhook', 
  express.raw({ type: 'application/json' }), 
  (req, res) => paymentController.handleWebhook(req, res)
);


app.use(express.json());
app.use(passport.initialize());

app.use("/api/payments", paymentRouter)
app.use("/api/auths", authRouter)
app.use("/api/users", userRouter)
app.use("/api/availability", availabilityRouter)
app.use("/api/reviews", reviewRouter)
app.use("/api/services", serviceRouter)
app.use("/api/appointments", appointmentRouter)

app.get('/', (req, res) => {
  res.send('API de agendamentos de serviços funcionando!');
});

export { app };
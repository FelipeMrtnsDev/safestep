import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { paymentRouter } from './routes/payment.routes.js';
import { newsRouter } from './routes/news.routes.js';
import { tensionRouter } from './routes/tension.routes.js';
import { authRouter } from './routes/auth.routes.js';
import { PaymentController } from './controllers/PaymentController.js';
import { billingRouter } from './routes/billing.routes.js';
import { curationRouter } from './routes/curation.routes.js';
const app = express();
const whitelist = [
    process.env.CLIENT_URL,
    'https://cron-job.org'
];
const allowedOrigins = whitelist.filter(Boolean);
const corsOptions = {
    origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes(origin)) {
            callback(null, true);
        }
        else {
            callback(new Error('Acesso não permitido pela política de CORS'));
        }
    },
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization', 'x-cron-secret', 'stripe-signature'],
    credentials: true,
};
app.use(cors(corsOptions));
const paymentController = new PaymentController();
app.post('/api/payments/webhook', express.raw({ type: 'application/json' }), paymentController.handleWebhook);
app.use(express.json());
app.get("/", (req, res) => {
    res.send("ola mundo");
});
app.use('/api/auth', authRouter);
app.use('/api/payments', paymentRouter);
app.use('/api/news', newsRouter);
app.use('/api/tension', tensionRouter);
app.use('/api/billing', billingRouter);
app.use('/api/curation', curationRouter);
export { app };

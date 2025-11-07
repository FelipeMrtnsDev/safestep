import { PaymentService } from '../services/PaymentService.js';
export class PaymentController {
    createRegistrationSession = async (req, res) => {
        const paymentService = new PaymentService();
        const { email, password, name } = req.body;
        try {
            const session = await paymentService.createRegistrationSession({ email, password, name });
            res.status(200).json({ url: session.url });
        }
        catch (error) {
            res.status(400).json({ error: error.message });
        }
    };
    createCheckoutSession = async (req, res) => {
        const paymentService = new PaymentService();
        const userId = req.userId;
        if (!userId) {
            res.status(401).json({ error: 'Utilizador não autenticado.' });
            return;
        }
        try {
            const session = await paymentService.createCheckoutSessionForExistingUser(userId);
            res.status(200).json({ url: session.url });
        }
        catch (error) {
            res.status(500).json({ error: error.message });
        }
    };
    handleWebhook = async (req, res) => {
        const paymentService = new PaymentService();
        const sig = req.headers['stripe-signature'];
        try {
            await paymentService.handleWebhookEvent(req.body, sig);
            res.status(200).json({ received: true });
        }
        catch (error) {
            res.status(400).json({ error: `Webhook Error: ${error.message}` });
        }
    };
}

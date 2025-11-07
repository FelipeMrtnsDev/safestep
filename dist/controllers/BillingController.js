import { BillingService } from '../services/BillingService.js';
export class BillingController {
    getDetails = async (req, res) => {
        const billingService = new BillingService();
        const userId = req.userId;
        if (!userId) {
            res.status(401).json({ error: 'Utilizador não autenticado.' });
            return;
        }
        try {
            const details = await billingService.getBillingDetails(userId);
            res.status(200).json(details);
        }
        catch (error) {
            res.status(500).json({ error: error.message });
        }
    };
}

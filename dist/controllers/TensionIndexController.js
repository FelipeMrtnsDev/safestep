import { TensionIndexService } from '../services/TensionIndexService.js';
export class TensionIndexController {
    get = async (req, res) => {
        const tensionService = new TensionIndexService();
        const userId = req.userId;
        if (!userId) {
            res.status(401).json({ error: 'Utilizador não autenticado.' });
            return;
        }
        try {
            const tensionIndex = await tensionService.calculateGlobalIndex(userId);
            res.status(200).json(tensionIndex);
        }
        catch (error) {
            res.status(403).json({ error: error.message });
        }
    };
}

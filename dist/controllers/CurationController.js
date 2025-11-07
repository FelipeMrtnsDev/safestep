import { NewsCurationService } from '../services/NewsCurationService.js';
export class CurationController {
    async run(req, res) {
        const cronSecret = req.headers['x-cron-secret'];
        if (cronSecret !== process.env.CRON_SECRET) {
            console.warn('Tentativa de acesso não autorizado à rota de cron.');
            res.status(401).json({ error: 'Acesso não autorizado' });
        }
        const curationService = new NewsCurationService();
        try {
            console.log('Iniciando processo de curadoria de notícias via rota de cron...');
            const result = await curationService.curateAndStoreNews();
            res.status(200).json({
                message: 'Processo de curadoria finalizado com sucesso!',
                ...result
            });
        }
        catch (error) {
            console.error('Erro no processo de curadoria:', error);
            res.status(500).json({ error: 'Falha no processo de curadoria de notícias.', details: error.message });
        }
    }
}

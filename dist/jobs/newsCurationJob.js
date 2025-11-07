import cron from 'node-cron';
import { NewsCurationService } from '../services/NewsCurationService.js';
export function startNewsCurationJob() {
    // Para testar '*/2 * * * *' para rodar a cada 2 minutos.
    console.log('📰 Agendador de curadoria de notícias iniciado. Rodando a cada hora.');
    cron.schedule('0 * * * *', async () => {
        console.log('⏰ Executando a tarefa agendada de curadoria de notícias...');
        const curationService = new NewsCurationService();
        try {
            await curationService.curateAndStoreNews();
            console.log('✅ Tarefa de curadoria agendada finalizada com sucesso.');
        }
        catch (error) {
            console.error('❌ Erro ao executar a tarefa agendada de curadoria:', error);
        }
    });
}

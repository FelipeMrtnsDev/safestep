import { NewsCurationService } from './NewsCurationService';
export class CurationService {
    async runCurationTask() {
        console.log('⏰ Executando a tarefa de curadoria de notícias via rota de cron...');
        const curation = new NewsCurationService();
        const result = await curation.curateAndStoreNews();
        console.log('✅ Tarefa de curadoria via cron finalizada com sucesso.');
        return result;
    }
}

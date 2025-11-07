import { NewsCurationService } from '../services/NewsCurationService.js';
import { NewsService } from '../services/NewsService.js';
export class NewsController {
    async list(req, res) {
        const newsService = new NewsService();
        const page = parseInt(req.query.page) || 1;
        const pageSize = parseInt(req.query.pageSize) || 10;
        const tag = req.query.tag;
        const searchTerm = req.query.search;
        try {
            const userId = req.userId;
            const paginatedResult = await newsService.getNews(userId, page, pageSize, tag, searchTerm);
            res.status(200).json(paginatedResult);
        }
        catch (error) {
            res.status(403).json({ error: error.message });
        }
    }
    async listTags(req, res) {
        const newsService = new NewsService();
        try {
            const tags = await newsService.getAllTags();
            res.status(200).json(tags);
        }
        catch (error) {
            console.error("Erro no controller ao buscar tags:", error);
            res.status(500).json({ error: "Falha ao buscar a lista de tags." });
        }
    }
    async resetAndRepopulate(req, res) {
        const newsCurationService = new NewsCurationService();
        try {
            console.log('Recebida requisição para resetar e repopular notícias...');
            const result = await newsCurationService.deleteAllNewsAndRepopulate();
            res.status(200).json({
                message: "Banco de dados de notícias resetado e repopulado com sucesso.",
                ...result
            });
        }
        catch (error) {
            console.error("Erro no controller ao tentar resetar notícias:", error);
            res.status(500).json({ error: "Ocorreu uma falha no servidor ao processar sua solicitação." });
        }
    }
}

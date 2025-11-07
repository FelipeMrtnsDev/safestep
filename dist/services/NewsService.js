import { prisma } from '../lib/prisma.js';
export class NewsService {
    async getAllTags() {
        const newsWithTags = await prisma.news.findMany({
            select: {
                tags: true,
            },
        });
        const allTagsFlattened = newsWithTags.flatMap(item => item.tags);
        const uniqueTags = [...new Set(allTagsFlattened)];
        return uniqueTags;
    }
    async getNews(userId, page = 1, pageSize = 10, tag, // <-- NOVO PARÂMETRO
    searchTerm // <-- NOVO PARÂMETRO
    ) {
        const pageNumber = Math.max(1, page);
        const limit = Math.max(1, pageSize);
        const skip = (pageNumber - 1) * limit;
        // Cria uma cláusula 'where' dinâmica para a consulta
        const whereClause = {};
        if (tag) {
            // 'has' é usado para buscar em campos de array de strings no Prisma
            whereClause.tags = { has: tag };
        }
        if (searchTerm) {
            // Adiciona a busca por texto no título ou no resumo (case-insensitive)
            whereClause.OR = [
                { titulo: { contains: searchTerm, mode: 'insensitive' } },
                { resumo: { contains: searchTerm, mode: 'insensitive' } },
            ];
        }
        // Usa a cláusula 'where' tanto para buscar os dados quanto para contar o total
        const news = await prisma.news.findMany({
            where: whereClause, // Aplica os filtros
            orderBy: { published_at: 'desc' },
            take: limit,
            skip: skip,
        });
        // A contagem TOTAL agora é baseada nos itens FILTRADOS
        const totalNews = await prisma.news.count({
            where: whereClause, // Usa a mesma cláusula para a contagem ser correta
        });
        return {
            data: news,
            pagination: {
                totalItems: totalNews,
                totalPages: Math.ceil(totalNews / limit),
                currentPage: pageNumber,
                pageSize: limit,
            },
        };
    }
}

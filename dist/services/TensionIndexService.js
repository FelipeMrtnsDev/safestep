import { prisma } from "../lib/prisma.js";
export class TensionIndexService {
    async calculateGlobalIndex(userId) {
        // 1. Garante que o utilizador tem uma assinatura ativa (sem alterações)
        const subscription = await prisma.subscription.findFirst({
            where: { user_id: userId, status: "ATIVA" },
        });
        if (!subscription) {
            throw new Error("Acesso negado. Assinatura não encontrada ou inativa.");
        }
        // 2. Busca as notícias dos últimos 7 dias que possuem um nível de tensão
        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
        const recentNews = await prisma.news.findMany({
            where: {
                tension_level: { not: null },
                published_at: { gte: sevenDaysAgo },
            },
            orderBy: {
                published_at: "desc",
            },
        });
        if (recentNews.length === 0) {
            return {
                index: 0.0,
                last_updated: new Date(),
                message: "Ainda não há dados suficientes para calcular o índice.",
            };
        }
        // 3. Calcula a soma ponderada dos níveis de tensão e a soma dos pesos
        let weightedSum = 0;
        let totalWeight = 0;
        const now = new Date();
        recentNews.forEach((news) => {
            const newsDate = new Date(news.published_at);
            const hoursDifference = (now.getTime() - newsDate.getTime()) / (1000 * 60 * 60);
            let weight = 0;
            if (hoursDifference <= 24) {
                // Últimas 24 horas
                weight = 1.0; // 100% do peso
            }
            else if (hoursDifference <= 72) {
                // De 1 a 3 dias
                weight = 0.5; // 50% do peso
            }
            else {
                // De 4 a 7 dias
                weight = 0.2; // 20% do peso
            }
            // O '!' afirma ao TypeScript que o valor não será nulo
            weightedSum += news.tension_level * weight;
            totalWeight += weight;
        });
        // 4. Calcula a média ponderada final
        // Evita divisão por zero se, por alguma razão, o peso total for 0
        const weightedAverage = totalWeight > 0 ? weightedSum / totalWeight : 0;
        return {
            index: parseFloat(weightedAverage.toFixed(1)),
            last_updated: new Date(),
        };
    }
}

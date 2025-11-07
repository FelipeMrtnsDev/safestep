import { prisma } from '../lib/prisma.js';
import axios from 'axios';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { NotificationService } from './NotificationService.js';
const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const aiModel = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
export class NewsCurationService {
    async deleteAllNewsAndRepopulate() {
        console.log('Iniciando processo de exclusão de todas as notícias...');
        await prisma.news.deleteMany({});
        console.log('Banco de dados de notícias limpo com sucesso.');
        console.log('Iniciando busca e curadoria de novas notícias...');
        return await this.curateAndStoreNews();
    }
    async sendNotificationToAllUsers(news) {
        const notificationService = new NotificationService();
        // 1. Busca todos os utilizadores com subscrição ativa
        const activeSubscribers = await prisma.user.findMany({
            where: {
                subscription: {
                    status: 'ATIVA'
                }
            }
        });
        console.log(`A enviar alerta para ${activeSubscribers.length} subscritores ativos...`);
        // 2. Envia um email para cada um
        for (const user of activeSubscribers) {
            await notificationService.sendCriticalAlert(user.email, {
                titulo: news.titulo,
                resumo: news.resumo,
                link_original: news.link_original,
            });
        }
    }
    async curateAndStoreNews() {
        const articles = await this.fetchNewsFromAPI();
        let newNewsCount = 0;
        const articlesToProcess = [];
        const negativeKeywords = [
            'netflix', 'jogos', 'game', 'streaming', 'série', 'filme', 'música', 'show',
            'novela', 'reality show', 'bbb', 'grammy', 'oscar', 'entretenimento', 'cultura',
            'exposição', 'teatro', 'esporte', 'futebol', 'campeonato', 'olimpíadas',
            'basquete', 'vôlei', 'tênis', 'corrida', 'celebridade', 'horóscopo',
            'receita', 'moda', 'beleza', 'dieta', 'fitness', 'bem-estar', 'turismo',
            'viagem', 'fofoca', 'influenciador', 'previsão do tempo', 'trânsito',
            'loteria', 'concurso público', 'educação'
        ];
        for (const article of articles) {
            const existingNews = await prisma.news.findFirst({ where: { link_original: article.url } });
            if (!existingNews) {
                const articleTitleLower = article.title.toLowerCase();
                const hasNegativeKeyword = negativeKeywords.some(keyword => articleTitleLower.includes(keyword));
                if (!hasNegativeKeyword) {
                    articlesToProcess.push(article);
                }
                else {
                    console.log(`Notícia descartada pelo pré-filtro: ${article.title}`);
                }
            }
        }
        // --- Etapa 2: Se houver artigos para processar, enviar todos em um único lote para a IA ---
        if (articlesToProcess.length > 0) {
            console.log(`Enviando ${articlesToProcess.length} artigos para análise em lote...`);
            // Fazendo UMA ÚNICA chamada para a IA com todos os artigos
            const simplifiedNewsArray = await this.simplifyArticlesInBatch(articlesToProcess);
            if (simplifiedNewsArray) {
                // --- Etapa 3: Processar o resultado do lote ---
                for (const simplifiedNews of simplifiedNewsArray) {
                    if (simplifiedNews && simplifiedNews.is_relevant) {
                        // Encontra o artigo original correspondente pela URL
                        const originalArticle = articlesToProcess.find(a => a.url === simplifiedNews.original_url);
                        if (originalArticle) {
                            await prisma.news.create({
                                data: {
                                    titulo: simplifiedNews.titulo,
                                    resumo: simplifiedNews.resumo,
                                    tags: simplifiedNews.tags,
                                    imagem_url: originalArticle.image,
                                    link_original: originalArticle.url,
                                    published_at: new Date(originalArticle.publishedAt),
                                    tension_level: simplifiedNews.tension_level,
                                }
                            });
                            newNewsCount++;
                            console.log(`Nova notícia adicionada: ${simplifiedNews.titulo}`);
                        }
                    }
                    else if (simplifiedNews && !simplifiedNews.is_relevant) {
                        console.log(`Notícia descartada pela IA por irrelevância: ${simplifiedNews.titulo}`);
                    }
                }
            }
        }
        console.log(`${articles.length} notícias verificadas, ${newNewsCount} novas notícias adicionadas.`);
        return { verified: articles.length, added: newNewsCount };
    }
    async fetchNewsFromAPI() {
        const apiKey = process.env.GNEWS_API_KEY;
        const keywords = ['guerra', 'conflito', 'tensão geopolítica', 'Irã', 'Israel', 'Ucrânia', 'Rússia', 'Taiwan', 'ataque militar', 'Míssil', 'nuclear', 'petróleo', 'lula'];
        const query = `"${keywords.join('" OR "')}"`;
        const url = `https://gnews.io/api/v4/search?q=${encodeURIComponent(query)}&lang=pt&country=br&max=10&sortby=publishedAt&apikey=${apiKey}`;
        try {
            const response = await axios.get(url);
            return response.data.articles || [];
        }
        catch (error) {
            console.error('Erro ao buscar notícias da GNews API:', error.response?.data);
            throw new Error('Falha ao conectar com a API de notícias.');
        }
    }
    /**
     * NOVO MÉTODO: Analisa um lote de artigos em uma única chamada de API.
     */
    async simplifyArticlesInBatch(articles) {
        // Constrói uma string com todos os artigos para enviar no prompt
        const articlesString = articles.map((article, index) => {
            let contentToAnalyze = article.content || article.description || '';
            if (contentToAnalyze.length > 3000) { // Limita o conteúdo de cada artigo
                contentToAnalyze = contentToAnalyze.substring(0, 3000);
            }
            return `
--- ARTIGO ${index + 1} ---
URL Original: ${article.url}
Título Original: ${article.title}
Conteúdo: ${contentToAnalyze}
--- FIM ARTIGO ${index + 1} ---
`;
        }).join('\n');
        const prompt = `
      Você é um jornalista e analista de geopolítica rigoroso. Analise a SEGUINTE LISTA DE ARTIGOS.
      Para CADA artigo, gere um objeto JSON. No final, retorne um ÚNICO ARRAY JSON contendo todos os objetos gerados.
      
      A estrutura de cada objeto JSON deve ser: 
      {"titulo": "...", "resumo": "...", "tags": ["..."], "tension_level": X.X, "is_relevant": boolean, "is_critical_alert": boolean, "original_url": "..."}.

      Regras para CADA objeto:
      1.  "titulo": Crie um título curto e impactante.
      2.  "resumo": Escreva um resumo simples.
      3.  "tags": Escolha a ÚNICA tag mais relevante (ex: URGENTE, GEOPOLÍTICA, etc.).
      4.  "tension_level": Atribua uma nota de 1.0 a 10.0.
      5.  "is_relevant": Retorne 'true' APENAS SE a notícia for sobre conflitos ou suas consequências diretas.
      6.  "is_critical_alert": Retorne 'true' APENAS SE a notícia for de importância MÁXIMA e exigir um alerta imediato por email (ex: declaração de guerra entre potências, ataque nuclear, colapso económico iminente). Para todas as outras notícias, incluindo as "URGENTES" normais, retorne 'false'.
      7.  "original_url": Inclua a "URL Original" exata do artigo.

      LISTA DE ARTIGOS PARA ANÁLISE:
      ${articlesString}
    `;
        try {
            const result = await aiModel.generateContent(prompt);
            const textResponse = result.response.text();
            const jsonString = textResponse.replace(/```json/g, '').replace(/```/g, '').trim();
            const simplifiedDataArray = JSON.parse(jsonString);
            // Verificação para garantir que a resposta é um array
            if (Array.isArray(simplifiedDataArray)) {
                return simplifiedDataArray;
            }
            else {
                console.error("A resposta da IA não foi um array válido:", simplifiedDataArray);
                return null;
            }
        }
        catch (error) {
            console.error('Erro ao processar notícias em lote com a IA:', error);
            return null;
        }
    }
}

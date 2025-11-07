import { prisma } from '../lib/prisma.js';
export const subscriptionMiddleware = async (req, res, next) => {
    // 1. Obtém o userId que o 'authMiddleware' já deve ter colocado na requisição.
    const userId = req.userId;
    if (!userId) {
        // Se, por algum motivo, não houver userId, o utilizador não está autenticado.
        res.status(401).json({ error: 'Não autenticado.' });
    }
    try {
        // 2. Procura a subscrição do utilizador diretamente no banco de dados.
        const subscription = await prisma.subscription.findUnique({
            where: {
                user_id: userId,
            },
        });
        // 3. Verifica se a subscrição existe E se o status é 'ATIVA'.
        if (subscription && subscription.status === 'ATIVA') {
            // Se tudo estiver OK, permite que a requisição continue para o controller.
            next();
        }
        else {
            // Se não houver subscrição ou se ela não estiver ativa, retorna um erro 403.
            res.status(403).json({ error: 'Acesso negado. Requer uma subscrição ativa.' });
        }
    }
    catch (error) {
        res.status(500).json({ error: 'Erro interno do servidor ao verificar a subscrição.' });
    }
};

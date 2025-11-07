import { Request, Response, NextFunction } from 'express';
import { prisma } from '../lib/prisma.js';

// Lembre-se de ter esta declaração num ficheiro global de tipos ou aqui
declare module 'express-serve-static-core' {
    interface Request {
        userId?: string;
    }
}

export const subscriptionMiddleware = async (req: Request, res: Response, next: NextFunction) => {
    const userId = req.userId;

    if (!userId) {
        res.status(401).json({ error: 'Não autenticado.' });
    }

    try {
        const subscription = await prisma.subscription.findUnique({
            where: {
                userId: userId,
            },
        });

        if (subscription && subscription.status === 'ATIVA') {
            next();
        } else {
            res.status(403).json({ error: 'Acesso negado. Requer uma subscrição ativa.' });
        }
    } catch (error) {
        res.status(500).json({ error: 'Erro interno do servidor ao verificar a subscrição.' });
    }
};
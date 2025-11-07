import jwt from 'jsonwebtoken';
import { prisma } from '../lib/prisma.js';
export const authMiddleware = async (req, res, next) => {
    const { authorization } = req.headers;
    if (!authorization) {
        res.status(401).json({ error: 'Token não fornecido.' });
        return;
    }
    const parts = authorization.split(' ');
    if (parts.length !== 2 || parts[0] !== 'Bearer') {
        res.status(401).json({ error: 'Token mal formatado.' });
    }
    const token = parts[1];
    try {
        const jwtSecret = process.env.JWT_SECRET;
        if (!jwtSecret) {
            res.status(500).json({ error: 'Erro de configuração do servidor.' });
            return;
        }
        const decoded = jwt.verify(token, jwtSecret);
        const user = await prisma.user.findUnique({
            where: { id: decoded.id }
        });
        if (!user) {
            res.status(401).json({ error: 'Utilizador não encontrado.' });
        }
        req.userId = decoded.id;
        next();
    }
    catch (error) {
        res.status(401).json({ error: 'Token inválido ou expirado.' });
    }
};

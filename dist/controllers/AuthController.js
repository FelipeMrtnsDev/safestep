import { AuthService } from '../services/AuthService.js';
import { prisma } from '../lib/prisma.js';
import jwt from "jsonwebtoken";
export class AuthController {
    register = async (req, res) => {
        const { email, password, name } = req.body;
        const authService = new AuthService();
        try {
            const user = await authService.register({ email, password, name });
            const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, { expiresIn: '8h' });
            const userResponse = {
                id: user.id,
                email: user.email,
                name: user.name,
                subscriptionStatus: 'ATIVA'
            };
            //
            res.status(201).json({ user: userResponse, token });
        }
        catch (error) {
            res.status(400).json({ error: error.message });
        }
    };
    checkStatus = async (req, res) => {
        const authService = new AuthService();
        const userId = req.userId;
        if (!userId) {
            res.status(401).json({ error: 'Não autenticado.' });
            return;
        }
        try {
            const statusData = await authService.getSubscriptionStatus(userId);
            res.status(200).json(statusData);
        }
        catch (error) {
            res.status(500).json({ error: 'Falha ao verificar o status da subscrição.' });
        }
    };
    async login(req, res) {
        const { email, password } = req.body;
        const authService = new AuthService();
        try {
            const { user, token } = await authService.login({ email, password });
            const subscription = await prisma.subscription.findUnique({
                where: { user_id: user.id },
            });
            const userResponse = {
                id: user.id,
                email: user.email,
                subscriptionStatus: subscription?.status || 'INATIVA'
            };
            res.status(200).json({ user: userResponse, token });
        }
        catch (error) {
            res.status(401).json({ error: error.message });
        }
    }
    updateProfile = async (req, res) => {
        const authService = new AuthService();
        const userId = req.userId;
        const { name, currentPassword, newPassword } = req.body;
        if (!userId) {
            res.status(401).json({ error: 'Não autenticado.' });
            return;
        }
        try {
            const updatedUser = await authService.updateProfile({
                userId,
                name,
                currentPassword,
                newPassword,
            });
            res.status(200).json(updatedUser);
        }
        catch (err) {
            const error = err;
            res.status(400).json({ error: error.message });
        }
    };
}

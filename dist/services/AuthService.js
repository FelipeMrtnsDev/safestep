import { prisma } from '../lib/prisma.js';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
export class AuthService {
    async updateProfile({ userId, name, currentPassword, newPassword }) {
        const user = await prisma.user.findUnique({ where: { id: userId } });
        if (!user) {
            throw new Error('Usuário não encontrado.');
        }
        const dataToUpdate = {};
        if (name) {
            dataToUpdate.name = name;
        }
        if (currentPassword && newPassword) {
            const isPasswordCorrect = await bcrypt.compare(currentPassword, user.password_hash);
            if (!isPasswordCorrect) {
                throw new Error('A senha atual está incorreta.');
            }
            const newPasswordHash = await bcrypt.hash(newPassword, 8);
            dataToUpdate.password_hash = newPasswordHash;
        }
        if (Object.keys(dataToUpdate).length > 0) {
            const updatedUser = await prisma.user.update({
                where: { id: userId },
                data: dataToUpdate,
                select: { id: true, name: true }
            });
            return updatedUser;
        }
        return { id: user.id, name: user.name };
    }
    async register({ email, password, name }) {
        const existingUser = await prisma.user.findUnique({ where: { email } });
        if (existingUser) {
            throw new Error("Este e-mail já está em uso.");
        }
        const passwordHash = await bcrypt.hash(password, 8);
        const user = await prisma.user.create({
            data: {
                name,
                email,
                password_hash: passwordHash,
            },
        });
        await prisma.subscription.create({
            data: {
                user_id: user.id,
                status: 'ATIVA',
                provider_id: `free_${user.id}`,
                provider_customer_id: user.id,
            }
        });
        return user;
    }
    async getSubscriptionStatus(userId) {
        const subscription = await prisma.subscription.findUnique({
            where: { user_id: userId },
            select: { status: true }
        });
        return { status: subscription?.status || 'INATIVA' };
    }
    async login({ email, password }) {
        const user = await prisma.user.findUnique({ where: { email } });
        if (!user) {
            throw new Error('Credenciais inválidas');
        }
        const isPasswordCorrect = await bcrypt.compare(password, user.password_hash);
        if (!isPasswordCorrect) {
            throw new Error('Credenciais inválidas');
        }
        const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET || 'default_secret', {
            expiresIn: '1d',
        });
        return { user, token };
    }
}

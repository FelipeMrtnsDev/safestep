import { prisma } from '../lib/prisma.js';
import { AuthService } from './AuthService.js';
import Stripe from 'stripe';
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
    apiVersion: '2025-05-28.basil',
    typescript: true,
});
export class PaymentService {
    async createRegistrationSession({ email, password, name }) {
        const authService = new AuthService();
        const clientUrl = process.env.CLIENT_URL || 'http://localhost:3001';
        const priceId = process.env.STRIPE_PRICE_ID;
        if (!priceId) {
            throw new Error("ID do Preço do Stripe não está configurado.");
        }
        const existingUser = await prisma.user.findUnique({ where: { email } });
        if (existingUser) {
            throw new Error("Este e-mail já está registado. Tente fazer login.");
        }
        const newUser = await authService.register({ email, password, name });
        const session = await stripe.checkout.sessions.create({
            payment_method_types: ['card'],
            mode: 'subscription',
            customer_email: email,
            line_items: [{
                    price: priceId,
                    quantity: 1,
                }],
            metadata: {
                userId: newUser.id,
            },
            success_url: `${clientUrl}/payment-success`,
            cancel_url: `${clientUrl}/register`,
        });
        return { url: session.url };
    }
    async createCheckoutSessionForExistingUser(userId) {
        const clientUrl = process.env.CLIENT_URL || 'http://localhost:3001';
        const priceId = process.env.STRIPE_PRICE_ID;
        if (!priceId) {
            throw new Error("ID do Preço do Stripe não está configurado.");
        }
        const user = await prisma.user.findUnique({ where: { id: userId } });
        if (!user) {
            throw new Error('Utilizador não encontrado.');
        }
        const session = await stripe.checkout.sessions.create({
            payment_method_types: ['card'],
            mode: 'subscription',
            customer_email: user.email,
            line_items: [{
                    price: priceId,
                    quantity: 1,
                }],
            metadata: {
                userId: user.id,
            },
            success_url: `${clientUrl}/dashboard?payment=success`,
            cancel_url: `${clientUrl}/dashboard`,
        });
        return { url: session.url };
    }
    async handleWebhookEvent(body, signature) {
        const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
        let event;
        try {
            event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
        }
        catch (err) {
            throw new Error(`Webhook signature verification failed: ${err.message}`);
        }
        if (event.type === 'checkout.session.completed') {
            const session = event.data.object;
            const userId = session.metadata?.userId;
            const stripeSubscriptionId = session.subscription?.toString();
            const stripeCustomerId = session.customer?.toString();
            if (!userId || !stripeSubscriptionId || !stripeCustomerId) {
                throw new Error('Dados essenciais em falta no webhook do Stripe.');
            }
            await this.activateSubscription(userId, stripeSubscriptionId, stripeCustomerId);
        }
        return { received: true };
    }
    async activateSubscription(userId, stripeSubscriptionId, stripeCustomerId) {
        await prisma.subscription.upsert({
            where: { user_id: userId },
            create: {
                user_id: userId,
                provider_id: stripeSubscriptionId,
                provider_customer_id: stripeCustomerId,
                status: 'ATIVA'
            },
            update: {
                provider_id: stripeSubscriptionId,
                provider_customer_id: stripeCustomerId,
                status: 'ATIVA'
            }
        });
    }
}

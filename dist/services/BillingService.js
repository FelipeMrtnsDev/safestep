import { prisma } from '../lib/prisma.js';
import Stripe from 'stripe';
const stripeClient = new Stripe(process.env.STRIPE_SECRET_KEY, {
    apiVersion: '2025-05-28.basil',
    typescript: true,
});
export class BillingService {
    async getBillingDetails(userId) {
        const userWithSubscription = await prisma.user.findUnique({
            where: { id: userId },
            include: { subscription: true },
        });
        if (!userWithSubscription || !userWithSubscription.subscription?.provider_id) {
            throw new Error('Utilizador ou subscrição não encontrados.');
        }
        const stripeSubscriptionId = userWithSubscription.subscription.provider_id;
        try {
            const subscription = await stripeClient.subscriptions.retrieve(stripeSubscriptionId);
            const currentPeriodEnd = subscription.items.data.find((obj) => obj.current_period_end);
            const price = subscription.items.data[0]?.price;
            const billingData = {
                planName: 'Premium',
                price: `R$ ${((price?.unit_amount || 0) / 100).toFixed(2).replace('.', ',')}`,
                priceInterval: `/${price?.recurring?.interval === "month" ? "mês" : "indisponível"}`,
                status: userWithSubscription.subscription.status,
                paymentMethodLast4: `${subscription.payment_settings?.payment_method_types?.[0] === "card" ? "cartão" : "indisponível"}`,
                NextBillingDate: currentPeriodEnd?.current_period_end
            };
            return billingData;
        }
        catch (error) {
            return {
                planName: 'Premium',
                price: 'R$ 29,90',
                priceInterval: '/mês',
                status: userWithSubscription.subscription.status,
                nextBillingDate: 'Indisponível',
                paymentMethodLast4: 'N/A',
            };
        }
    }
    async createCustomerPortalSession(userId) {
        const clientUrl = process.env.CLIENT_URL || 'http://localhost:3001';
        const subscription = await prisma.subscription.findUnique({ where: { user_id: userId } });
        if (!subscription || !subscription.provider_customer_id) {
            throw new Error("Cliente do Stripe não encontrado para este utilizador.");
        }
        const portalSession = await stripeClient.billingPortal.sessions.create({
            customer: subscription.provider_customer_id,
            return_url: `${clientUrl}/settings`,
        });
        return { url: portalSession.url };
    }
}

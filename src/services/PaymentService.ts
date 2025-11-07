import { prisma } from '../lib/prisma';
import { AuthService } from './AuthService';
import Stripe from 'stripe';
import { UserRole } from '@prisma/client';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2025-05-28.basil', 
  typescript: true,
});

interface UserData {
  email: string;
  password: string;
  name: string;
  role?: UserRole;
}

async function retry<T>(fn: () => Promise<T>, retries = 3, delay = 1000): Promise<T> {
  let lastError: Error | undefined;
  for (let i = 0; i < retries; i++) {
    try {
      return await fn();
    } catch (error: any) {
      lastError = error;
      if (i < retries - 1) {
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
  }
  throw lastError;
}


export class PaymentService {
  async createRegistrationSession({ email, password, name }: UserData) {
    const authService = new AuthService();
    const clientUrl = process.env.CLIENT_URL || 'http://localhost:3001';
    const priceId = process.env.STRIPE_PRICE_ID;

    if (!priceId) {
      throw new Error("O ID do preço do Stripe (STRIPE_PRICE_ID) não está configurado no .env");
    }

    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      throw new Error("Este e-mail já está cadastrado. Por favor, tente fazer login.");
    }

    const newUser = await authService.register({ email, password, name, role: 'CLIENT' });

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
      success_url: `${clientUrl}/payment-success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${clientUrl}/register`,
    });

    return { url: session.url };
  }

  async createCheckoutSessionForExistingUser(userId: string) {
    const clientUrl = process.env.CLIENT_URL || 'http://localhost:3001';
    const priceId = process.env.STRIPE_PRICE_ID;

    if (!priceId) {
      throw new Error("O ID do preço do Stripe (STRIPE_PRICE_ID) não está configurado no .env");
    }

    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
        throw new Error('Usuário não encontrado.');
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
        success_url: `${clientUrl}/dashboard?payment=success&session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${clientUrl}/dashboard`,
    });
    
    return { url: session.url };
  }

  async handleWebhookEvent(body: Buffer, signature: string) {
    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET!;
    let event: Stripe.Event;

    try {
      event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
    } catch (err: any) {
      console.error(`⚠️  Webhook signature verification failed: ${err.message}`);
      throw new Error(`Webhook signature verification failed: ${err.message}`);
    }

    if (event.type === 'checkout.session.completed') {
      const session = event.data.object as Stripe.Checkout.Session;
      
      if (session.mode !== 'subscription') {
        console.log(`Ignorando sessão de checkout que não é de assinatura: ${session.id}`);
        return { received: true };
      }

      const fullSession = await retry(() => 
        stripe.checkout.sessions.retrieve(session.id, {
          expand: ['subscription', 'customer'],
        })
      );
      
      const userId = fullSession.metadata?.userId;
      const subscription = fullSession.subscription;
      const customer = fullSession.customer;

      if (!userId) {
        throw new Error('Metadata com userId não encontrado no evento do webhook.');
      }
      
      if (!customer || typeof customer === 'string' || customer.deleted) {
          throw new Error('Objeto Customer não encontrado, não expandido ou deletado.');
      }

      if (
        !subscription ||
        typeof subscription === 'string' ||
        !('current_period_end' in subscription) ||
        typeof subscription.current_period_end !== 'number'
      ) {
        throw new Error('Objeto Subscription não foi encontrado, não foi expandido corretamente ou está incompleto.');
      }

      await this.activateSubscription(
        userId, 
        subscription.id, 
        customer.id,
        new Date(subscription.current_period_end * 1000),
        subscription.status
      );
    } else {
        console.log(`Evento de webhook não tratado: ${event.type}`);
    }
    
    return { received: true };
  }

  private async activateSubscription(
    userId: string, 
    stripeSubscriptionId: string, 
    stripeCustomerId: string, 
    nextBillingDate: Date,
    status: Stripe.Subscription.Status
  ) {
    await prisma.$transaction(async (tx) => {
      await tx.user.update({
        where: { id: userId },
        data: { role: 'PROVIDER' },
      });

      await tx.subscription.upsert({
        where: {
          userId: userId,
        },
        update: {
          plan: 'PAID',
          status: status,
          stripeSubscriptionId: stripeSubscriptionId,
          stripeCustomerId: stripeCustomerId,
          currentPeriodEnd: nextBillingDate,
        },
        create: {
          userId: userId,
          plan: 'PAID',
          status: status,
          stripeSubscriptionId: stripeSubscriptionId,
          stripeCustomerId: stripeCustomerId,
          currentPeriodEnd: nextBillingDate,
        }
      });
    });

    console.log(`✅ Assinatura ativada com sucesso para o usuário: ${userId}`);
  }
}
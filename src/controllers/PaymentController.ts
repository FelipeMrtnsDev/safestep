import { Request, Response } from 'express';
import { PaymentService } from '../services/PaymentService.js';

export class PaymentController {
  constructor(private paymentService: PaymentService) {}

  public async createRegistrationSession(req: Request, res: Response): Promise<void> {
    try {
      const { email, password, name } = req.body;

      if (!email || !password || !name) {
        res.status(400).json({ error: 'E-mail, senha e nome são obrigatórios.' });
        return;
      }

      const result = await this.paymentService.createRegistrationSession({ email, password, name });
      res.status(201).json(result);

    } catch (error: any) {
      if (error.message.includes('e-mail já está registado')) {
        res.status(409).json({ error: error.message });
      } else {
        console.error('Erro ao criar sessão de registro:', error);
        res.status(500).json({ error: 'Erro interno do servidor.' });
      }
    }
  }

  public async createCheckoutSessionForExistingUser(req: Request, res: Response): Promise<void> {
    try {
      const userId = (req as any).user?.id;

      if (!userId) {
        res.status(401).json({ error: 'Usuário não autenticado.' });
        return;
      }

      const result = await this.paymentService.createCheckoutSessionForExistingUser(userId);
      res.status(201).json(result);

    } catch (error: any) {
      if (error.message.includes('Utilizador não encontrado')) {
        res.status(404).json({ error: error.message });
      } else {
        console.error('Erro ao criar sessão de checkout para usuário existente:', error);
        res.status(500).json({ error: 'Erro interno do servidor.' });
      }
    }
  }

  public async handleWebhook(req: Request, res: Response): Promise<void> {
    const signature = req.headers['stripe-signature'] as string;

    // if (!signature) {
    //   res.status(400).send('Assinatura do webhook ausente.');
    //   return;
    // }

    try {
      const rawBody = req.body;
      await this.paymentService.handleWebhookEvent(rawBody, signature);
      res.status(200).json({ received: true });

    } catch (error: any) {
      console.error(`❌ Erro no processamento do webhook:`, error.message);
      res.status(400).send(`Webhook Error: ${error.message}`);
    }
  }
}

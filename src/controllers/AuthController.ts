import { Request, Response } from 'express';
import { AuthService } from 'src/services/AuthService.js';
import { prisma } from '../lib/prisma.js';
import jwt from 'jsonwebtoken';

export class AuthController {
  private authService: AuthService;

  constructor() {
    this.authService = new AuthService();
  }

  public googleCallback = (req: Request, res: Response) => {

    const userPayload = req.user as { token: string };

    if (!userPayload || !userPayload.token) {
      const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
      res.redirect(`${frontendUrl}/login?error=auth_failed`);
    }
    
    const { token } = userPayload;
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';

    res.redirect(`${frontendUrl}/login-success?token=${token}`);
  };

  public register = async (req: Request, res: Response) => {
    const { email, password, name } = req.body;

    try {
      const user = await this.authService.register({ email, password, name });
      const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET!, { expiresIn: '8h' });

      const userResponse = {
        id: user.id,
        email: user.email,
        name: user.name,
        subscriptionStatus: 'ACTIVE',
      };

      res.status(201).json({ user: userResponse, token });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  };

  public login = async (req: Request, res: Response) => {
    const { email, password } = req.body;

    try {
      const { user, token } = await this.authService.login({ email, password });

      const subscription = await prisma.subscription.findFirst({
        where: { userId: user.id },
        orderBy: { createdAt: 'desc' },
      });

      const userResponse = {
        id: user.id,
        email: user.email,
        name: user.name,
        subscriptionStatus: subscription?.status || 'INACTIVE',
      };

      res.status(200).json({ user: userResponse, token });
    } catch (error: any) {
      res.status(401).json({ error: error.message });
    }
  };
}
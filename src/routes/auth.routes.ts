import { Router } from 'express';
import { AuthController } from '../controllers/AuthController.js';
import { authMiddleware } from '../middlewares/authMiddleware.js';
import passport from 'passport';

const authRouter = Router();
const authController = new AuthController();

authRouter.post('/register', authController.register);

authRouter.post('/login', authController.login);

authRouter.get(
  '/google',
  passport.authenticate('google', {
    scope: ['profile', 'email', 'https://www.googleapis.com/auth/gmail.readonly'],
    accessType: 'offline', 
    prompt: 'consent',
    session: false 
  })
);

authRouter.get(
  '/google/callback',
  passport.authenticate('google', { failureRedirect: '/login-failed', session: false }),
  authController.googleCallback
);

export { authRouter };
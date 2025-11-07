import { Router } from 'express';
import { TensionIndexController } from '../controllers/TensionIndexController.js';
import { authMiddleware } from '../middlewares/authMiddleware.js';
const tensionRouter = Router();
const tensionController = new TensionIndexController();
// CORREÇÃO: O middleware de autenticação é agora aplicado diretamente na rota,
// em vez de ser aplicado a todo o router com .use().
// Esta abordagem é mais explícita e resolve o problema de tipagem.
tensionRouter.get('/index', authMiddleware, tensionController.get);
export { tensionRouter };

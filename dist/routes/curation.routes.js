import { Router } from 'express';
import { CurationController } from '../controllers/CurationController.js';
const curationRouter = Router();
const curationController = new CurationController();
curationRouter.post('/run', curationController.run);
export { curationRouter };

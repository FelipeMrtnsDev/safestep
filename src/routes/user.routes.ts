import { Router } from 'express';
import { authMiddleware } from '../middlewares/authMiddleware.js';
import { UserController } from 'src/controllers/UserController.js';

const userRouter = Router();
const userController = new UserController();

userRouter.get(
  '/status',
  authMiddleware,
  userController.checkStatus
);

userRouter.put(
  '/update',
  authMiddleware,
  userController.updateProfile
);

userRouter.patch(
  '/:id/role',
  authMiddleware,
  userController.updateUserRole
);

userRouter.delete(
  '/delete',
  authMiddleware,
  userController.deleteProfile
);

userRouter.get(
  '/',
  authMiddleware,
  userController.getAllProfiles
);

userRouter.get(
  '/:id',
  authMiddleware,
  userController.getProfileById
);

export { userRouter };
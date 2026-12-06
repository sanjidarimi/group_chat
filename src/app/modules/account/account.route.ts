import { Router } from 'express';
import auth from '../../middlewares/auth.js';
import RequestValidator from '../../middlewares/request_validator.js';
import { changePasswordSchema, loginSchema, registerSchema } from './account.validation.js';
import { AccountController } from './account.controller.js';

const accountRoute = Router();

accountRoute.post('/register', RequestValidator(registerSchema), AccountController.register);
accountRoute.post('/login', RequestValidator(loginSchema), AccountController.login);
accountRoute.get('/me', auth(), AccountController.getMe);
accountRoute.patch(
  '/change-password',
  auth(),
  RequestValidator(changePasswordSchema),
  AccountController.changePassword,
);

export default accountRoute;

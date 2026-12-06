import { NextFunction, Request, Response, Router } from 'express';
import auth from './app/middlewares/auth.js';
import accountRouter from './app/modules/account/account.route.js';
import groupRouter from './app/modules/group/group.route.js';
import messageRouter from './app/modules/message/message.route.js';

const appRouter = Router();

const PUBLIC_AUTH_PATHS = new Set(['/auth/register', '/auth/login']);

appRouter.use((req: Request, res: Response, next: NextFunction) => {
  if (req.method === 'POST' && PUBLIC_AUTH_PATHS.has(req.path)) {
    return next();
  }
  return auth()(req, res, next);
});

const moduleRoutes = [
  { path: '/auth', route: accountRouter },
  { path: '/groups', route: groupRouter },
  { path: '/groups', route: messageRouter },
];

moduleRoutes.forEach((route) => appRouter.use(route.path, route.route));
export default appRouter;

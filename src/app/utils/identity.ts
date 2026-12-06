import type { Request } from 'express';
import { AppError } from './app_error.js';

/**
 * Extracts the verified user ID from `req.user` (populated by `auth()`).
 * Never reads client-supplied `userId` or `senderId` from body, query, or params.
 */
export const getAuthenticatedUserId = (req: Request): string => {
  const userId = req.user?.userId ?? req.user?.accountId;
  if (!userId) {
    throw new AppError('You are not authorized', 401);
  }
  return userId;
};

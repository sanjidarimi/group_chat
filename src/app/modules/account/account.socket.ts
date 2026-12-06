import type { Socket } from 'socket.io';
import { configs } from '../../configs/index.js';
import { AppError } from '../../utils/app_error.js';
import { type JwtPayloadType, jwtHelpers } from '../../utils/JWT.js';

export type SocketUser = {
  userId: string;
  email: string;
};

const extractHandshakeToken = (socket: Socket): string | undefined => {
  const raw = socket.handshake.auth?.token;
  if (typeof raw !== 'string') return undefined;
  const trimmed = raw.trim();
  if (!trimmed) return undefined;
  return trimmed.startsWith('Bearer ') ? trimmed.slice(7).trim() : trimmed;
};

/**
 * Socket.IO handshake middleware that verifies the JWT from `socket.handshake.auth.token`
 * and attaches the authenticated user to `socket.data.user`.
 */
export const socketAuthMiddleware = (socket: Socket, next: (err?: Error) => void): void => {
  try {
    const token = extractHandshakeToken(socket);
    if (!token) {
      return next(new AppError('Authentication token missing', 401));
    }

    const payload = jwtHelpers.verifyToken<JwtPayloadType>(token, configs.jwt.access_token);
    const userId = payload.userId ?? payload.accountId;

    if (!userId) {
      return next(new AppError('Invalid token payload', 401));
    }

    socket.data.user = {
      userId,
      email: payload.email,
    } satisfies SocketUser;

    next();
  } catch (err) {
    next(err instanceof Error ? err : new AppError('Unauthorized', 401));
  }
};

/**
 * Extracts the verified user ID from `socket.data.user` (populated by `socketAuthMiddleware`).
 * Never trusts `userId` or `senderId` from client event payloads.
 */
export const getSocketUserId = (socket: Socket): string => {
  const userId = (socket.data.user as SocketUser | undefined)?.userId;
  if (!userId) {
    throw new AppError('Unauthorized', 401);
  }
  return userId;
};

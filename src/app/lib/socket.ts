import { Server as IOServer } from 'socket.io';
import type { Server as HttpServer } from 'node:http';
import { configs } from '../configs/index.js';
import { getSocketUserId, socketAuthMiddleware } from '../modules/account/account.socket.js';
import { registerGroupSocketHandlers } from '../modules/group/group.socket.js';
import { registerMessageSocketHandlers } from '../modules/message/message.socket.js';
import { registerPresenceSocketHandlers } from '../modules/presence/presence.socket.js';
import { logger } from './logger.js';

let io: IOServer | null = null;

export function initSocketIO(httpServer: HttpServer): IOServer {
  if (io) return io;

  io = new IOServer(httpServer, {
    cors: {
      origin: configs.cors_origins,
      methods: ['GET', 'POST'],
      credentials: true,
    },
    allowEIO3: true,
  });

  io.use(socketAuthMiddleware);

  const ioServer = io;
  ioServer.on('connection', (socket) => {
    const userId = getSocketUserId(socket);
    void socket.join(userId);
    registerGroupSocketHandlers(socket);
    registerMessageSocketHandlers(ioServer, socket);
    registerPresenceSocketHandlers(ioServer, socket);
  });

  logger.info('Socket.io server initialized');
  return io;
}

export function getIO(): IOServer {
  if (!io) {
    throw new Error('Socket.io has not been initialized. Call initSocketIO first.');
  }
  return io;
}

export { io };

import type { Server as IOServer, Socket } from 'socket.io';
import { logger } from '../../lib/logger.js';
import { requireSocketGroupMember } from '../../middlewares/group_role.js';
import { AppError } from '../../utils/app_error.js';
import { getSocketUserId } from '../account/account.socket.js';
import { PresenceService } from './presence.service.js';
import { typingPayloadSchema } from './presence.validation.js';

type SocketAck<T = Record<string, never>> = (
  response: { success: true; data: T } | { success: false; message: string },
) => void;

const sendAck = <T>(
  ack: unknown,
  payload: { success: true; data: T } | { success: false; message: string },
) => {
  if (typeof ack === 'function') {
    (ack as SocketAck<T>)(payload);
  }
};

const broadcastPresenceUpdate = async (
  ioServer: IOServer,
  userId: string,
  isOnline: boolean,
  lastSeen: Date,
) => {
  const groupIds = await PresenceService.getUserGroupIds(userId);
  for (const groupId of groupIds) {
    ioServer.to(groupId).emit('presence:update', {
      userId,
      isOnline,
      lastSeen,
    });
  }
};

const handleTypingEvent = async (
  _ioServer: IOServer,
  socket: Socket,
  payload: unknown,
  isTyping: boolean,
  ack?: unknown,
) => {
  try {
    const parsed = typingPayloadSchema.safeParse(payload);
    if (!parsed.success) {
      return sendAck(ack, {
        success: false,
        message: parsed.error.issues[0]?.message ?? 'Invalid payload',
      });
    }

    const { groupId } = parsed.data;
    const userId = getSocketUserId(socket);
    await requireSocketGroupMember(socket, groupId);

    socket.to(groupId).emit('typing:update', {
      groupId,
      userId,
      isTyping,
    });

    sendAck(ack, { success: true, data: {} });
  } catch (err) {
    sendAck(ack, {
      success: false,
      message:
        err instanceof AppError || err instanceof Error ? err.message : 'Typing event failed',
    });
  }
};

/** Registers typing & presence Socket.IO event handlers on an authenticated socket. */
export const registerPresenceSocketHandlers = (ioServer: IOServer, socket: Socket): void => {
  const userId = getSocketUserId(socket);
  const { isFirstConnection } = PresenceService.trackSocketConnect(userId, socket.id);
  const connectTime = new Date();

  void PresenceService.updateUserLastSeen(userId, connectTime)
    .then(() => {
      if (isFirstConnection) {
        return broadcastPresenceUpdate(ioServer, userId, true, connectTime);
      }
    })
    .catch((err) => {
      logger.error({ err, userId }, 'Failed to update/broadcast presence on connect');
    });

  socket.on('disconnect', () => {
    const { isLastConnection } = PresenceService.trackSocketDisconnect(userId, socket.id);
    if (isLastConnection) {
      const disconnectTime = new Date();
      void PresenceService.updateUserLastSeen(userId, disconnectTime)
        .then(() => broadcastPresenceUpdate(ioServer, userId, false, disconnectTime))
        .catch((err) => {
          logger.error({ err, userId }, 'Failed to update/broadcast presence on final disconnect');
        });
    }
  });

  socket.on('typing:start', (payload: unknown, ack?: unknown) =>
    handleTypingEvent(ioServer, socket, payload, true, ack),
  );
  socket.on('typing:stop', (payload: unknown, ack?: unknown) =>
    handleTypingEvent(ioServer, socket, payload, false, ack),
  );
};

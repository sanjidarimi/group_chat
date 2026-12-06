import type { Server as IOServer, Socket } from 'socket.io';
import { logger } from '../../lib/logger.js';
import { requireSocketGroupMember } from '../../middlewares/group_role.js';
import { AppError } from '../../utils/app_error.js';
import { getSocketUserId } from '../account/account.socket.js';
import { MessageService } from './message.service.js';
import { sendMessagePayloadSchema } from './message.validation.js';

type SocketAck<T> = (
  response: { success: true; data: T } | { success: false; message: string },
) => void;

type MessageWithSender = Awaited<ReturnType<typeof MessageService.createTextMessageInDb>>;

const sendAck = <T>(
  ack: unknown,
  payload: { success: true; data: T } | { success: false; message: string },
) => {
  if (typeof ack === 'function') {
    (ack as SocketAck<T>)(payload);
  }
};

/** Broadcasts a newly persisted message and its sender to the group room. */
export const emitMessageNew = (ioServer: IOServer, createdMessage: MessageWithSender): void => {
  const { sender, ...message } = createdMessage;
  ioServer.to(message.groupId).emit('message:new', { message, sender });
};

/** Broadcasts an updated message and its sender to the group room. */
export const emitMessageUpdated = (ioServer: IOServer, updatedMessage: MessageWithSender): void => {
  const { sender, ...message } = updatedMessage;
  ioServer.to(message.groupId).emit('message:updated', { message, sender });
};

/** Broadcasts a deleted message identifier to the group room. */
export const emitMessageDeleted = (
  ioServer: IOServer,
  deletedMessage: { id: string; groupId: string },
): void => {
  ioServer.to(deletedMessage.groupId).emit('message:deleted', {
    messageId: deletedMessage.id,
    groupId: deletedMessage.groupId,
  });
};

/** Registers message-related Socket.IO event handlers on an authenticated socket. */
export const registerMessageSocketHandlers = (ioServer: IOServer, socket: Socket): void => {
  socket.on('message:send', async (payload: unknown, ack?: unknown) => {
    try {
      const parsed = sendMessagePayloadSchema.safeParse(payload);
      if (!parsed.success) {
        return sendAck(ack, {
          success: false,
          message: parsed.error.issues[0]?.message ?? 'Invalid payload',
        });
      }

      const { groupId, content } = parsed.data;
      const senderId = getSocketUserId(socket);
      await requireSocketGroupMember(socket, groupId);

      // Persist to MongoDB before broadcasting so failed writes never emit message:new.
      const createdMessage = await MessageService.createTextMessageInDb({
        groupId,
        senderId,
        content,
      });

      emitMessageNew(ioServer, createdMessage);
      sendAck(ack, { success: true, data: { message: createdMessage } });
    } catch (err) {
      if (err instanceof AppError) {
        return sendAck(ack, { success: false, message: err.message });
      }

      logger.error({ err }, 'Failed to persist or broadcast message');
      sendAck(ack, { success: false, message: 'Failed to send message' });
    }
  });
};

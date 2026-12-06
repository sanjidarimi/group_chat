import type { Socket } from 'socket.io';
import { z } from 'zod';
import { requireSocketGroupMember } from '../../middlewares/group_role.js';

type SocketAck<T = Record<string, never>> = (
  response: { success: true; data: T } | { success: false; message: string },
) => void;

const groupRoomPayloadSchema = z.object({
  groupId: z.string().trim().min(1, 'Group ID is required'),
});

const sendAck = <T>(
  ack: unknown,
  payload: { success: true; data: T } | { success: false; message: string },
) => {
  if (typeof ack === 'function') {
    (ack as SocketAck<T>)(payload);
  }
};

/** Registers group-related Socket.IO event handlers on an authenticated socket. */
export const registerGroupSocketHandlers = (socket: Socket): void => {
  socket.on('group:join', async (payload: unknown, ack?: unknown) => {
    try {
      const parsed = groupRoomPayloadSchema.safeParse(payload);
      if (!parsed.success) {
        return sendAck(ack, {
          success: false,
          message: parsed.error.issues[0]?.message ?? 'Invalid payload',
        });
      }

      const { groupId } = parsed.data;
      await requireSocketGroupMember(socket, groupId);
      await socket.join(groupId);

      sendAck(ack, { success: true, data: {} });
    } catch (err) {
      sendAck(ack, {
        success: false,
        message: err instanceof Error ? err.message : 'Failed to join group',
      });
    }
  });

  socket.on('group:leave', async (payload: unknown, ack?: unknown) => {
    try {
      const parsed = groupRoomPayloadSchema.safeParse(payload);
      if (!parsed.success) {
        return sendAck(ack, {
          success: false,
          message: parsed.error.issues[0]?.message ?? 'Invalid payload',
        });
      }

      const { groupId } = parsed.data;
      await socket.leave(groupId);

      sendAck(ack, { success: true, data: {} });
    } catch (err) {
      sendAck(ack, {
        success: false,
        message: err instanceof Error ? err.message : 'Failed to leave group',
      });
    }
  });
};

import type { Prisma } from '@prisma/client';
import type { Request } from 'express';
import { prisma } from '../../lib/prisma.js';
import { AppError } from '../../utils/app_error.js';
import { getAuthenticatedUserId } from '../../utils/identity.js';
import type { UpdateMessageInput } from './message.validation.js';
import { getGroupMessagesQuerySchema } from './message.validation.js';

type CreateTextMessageInput = {
  groupId: string;
  senderId: string;
  content: string;
};

const createTextMessageInDb = async ({ groupId, senderId, content }: CreateTextMessageInput) => {
  return prisma.message.create({
    data: {
      groupId,
      senderId,
      content,
      type: 'TEXT',
    },
    include: {
      sender: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
    },
  });
};

const getGroupMessagesFromDb = async (req: Request) => {
  const groupId = req.params.groupId;
  if (typeof groupId !== 'string' || !groupId) {
    throw new AppError('Group ID is required', 400);
  }

  const { cursor, limit } = getGroupMessagesQuerySchema.parse(req.query);

  const rows = await prisma.message.findMany({
    where: { groupId },
    take: limit + 1,
    ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
    orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
    include: {
      sender: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
    },
  });

  const hasMore = rows.length > limit;
  const messages = hasMore ? rows.slice(0, limit) : rows;
  const nextCursor = hasMore ? (messages[messages.length - 1]?.id ?? null) : null;

  return {
    messages,
    nextCursor,
    hasMore,
  };
};

const findMutableMessage = async (groupId: unknown, messageId: unknown) => {
  if (typeof groupId !== 'string' || !groupId) {
    throw new AppError('Group ID is required', 400);
  }
  if (typeof messageId !== 'string' || !messageId) {
    throw new AppError('Message ID is required', 400);
  }

  const message = await prisma.message.findUnique({
    where: { id: messageId },
    select: { id: true, groupId: true, senderId: true, type: true },
  });

  if (!message || message.groupId !== groupId) {
    throw new AppError('Message not found', 404);
  }

  return message;
};

const createMessageFromRequest = async (req: Request) => {
  const senderId = getAuthenticatedUserId(req);
  const groupId = req.params.groupId;
  if (typeof groupId !== 'string' || !groupId) {
    throw new AppError('Group ID is required', 400);
  }

  const { content } = req.body as UpdateMessageInput;

  return createTextMessageInDb({ groupId, senderId, content });
};

const updateMessageInDb = async (req: Request) => {
  const userId = getAuthenticatedUserId(req);
  const message = await findMutableMessage(req.params.groupId, req.params.messageId);

  if (message.type !== 'TEXT') {
    throw new AppError('Only text messages can be edited', 400);
  }

  if (message.senderId !== userId) {
    throw new AppError('You can only edit your own messages', 403);
  }

  const { content } = req.body as UpdateMessageInput;

  return prisma.message.update({
    where: { id: message.id },
    data: { content },
    include: {
      sender: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
    },
  });
};

const deleteMessageFromDb = async (req: Request) => {
  const userId = getAuthenticatedUserId(req);
  const message = await findMutableMessage(req.params.groupId, req.params.messageId);

  if (message.type !== 'TEXT') {
    throw new AppError('Only text messages can be deleted', 400);
  }

  if (message.senderId !== userId) {
    const membership = await prisma.groupMember.findUnique({
      where: {
        groupId_userId: { groupId: message.groupId, userId },
      },
      select: { role: true },
    });

    if (!membership || membership.role !== 'ADMIN') {
      throw new AppError('You can only delete your own messages', 403);
    }
  }

  return prisma.message.delete({
    where: { id: message.id },
    select: { id: true, groupId: true },
  });
};

const createSystemMessageInTx = async (
  tx: Prisma.TransactionClient,
  { groupId, senderId, content }: CreateTextMessageInput,
) => {
  return tx.message.create({
    data: {
      groupId,
      senderId,
      content,
      type: 'SYSTEM',
    },
    include: {
      sender: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
    },
  });
};

export const MessageService = {
  createTextMessageInDb,
  createMessageFromRequest,
  getGroupMessagesFromDb,
  updateMessageInDb,
  deleteMessageFromDb,
  createSystemMessageInTx,
};

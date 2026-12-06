import { randomBytes } from 'node:crypto';
import type { Request } from 'express';
import { prisma } from '../../lib/prisma.js';
import { io } from '../../lib/socket.js';
import { AppError } from '../../utils/app_error.js';
import { getAuthenticatedUserId } from '../../utils/identity.js';
import { MessageService } from '../message/message.service.js';
import { emitMessageNew } from '../message/message.socket.js';
import type {
  CreateGroupInput,
  JoinGroupInput,
  RenameGroupInput,
  TransferAdminInput,
} from './group.validation.js';

const generateInviteCode = (): string => randomBytes(6).toString('hex');

const createGroupInDb = async (req: Request) => {
  const userId = getAuthenticatedUserId(req);
  const { name } = req.body as CreateGroupInput;
  const inviteCode = generateInviteCode();

  return prisma.$transaction(async (tx) => {
    const group = await tx.group.create({
      data: {
        name,
        inviteCode,
        createdBy: userId,
      },
    });

    await tx.groupMember.create({
      data: {
        groupId: group.id,
        userId,
        role: 'ADMIN',
      },
    });

    return group;
  });
};

const listUserGroupsFromDb = async (req: Request) => {
  const userId = getAuthenticatedUserId(req);

  const memberships = await prisma.groupMember.findMany({
    where: { userId },
    include: { group: true },
    orderBy: { joinedAt: 'desc' },
  });

  return memberships.map((membership) => ({
    id: membership.group.id,
    name: membership.group.name,
    inviteCode: membership.group.inviteCode,
    createdBy: membership.group.createdBy,
    createdAt: membership.group.createdAt,
    role: membership.role,
    joinedAt: membership.joinedAt,
  }));
};

const getGroupByIdFromDb = async (req: Request) => {
  const groupId = req.params.groupId;
  if (typeof groupId !== 'string' || !groupId) {
    throw new AppError('Group ID is required', 400);
  }

  const group = await prisma.group.findUnique({
    where: { id: groupId },
    select: {
      id: true,
      name: true,
      inviteCode: true,
      createdBy: true,
      createdAt: true,
      members: {
        select: {
          userId: true,
          role: true,
          joinedAt: true,
        },
        orderBy: { joinedAt: 'asc' },
      },
    },
  });

  if (!group) {
    throw new AppError('Group not found', 404);
  }

  return group;
};

const joinGroupInDb = async (req: Request) => {
  const userId = getAuthenticatedUserId(req);
  const { inviteCode } = req.body as JoinGroupInput;

  const group = await prisma.group.findUnique({
    where: { inviteCode },
  });

  if (!group) {
    throw new AppError('Invalid invite code', 404);
  }

  const existingMember = await prisma.groupMember.findUnique({
    where: {
      groupId_userId: { groupId: group.id, userId },
    },
  });

  if (existingMember) {
    throw new AppError('You are already a member of this group', 409);
  }

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { name: true },
  });

  const systemMessage = await prisma.$transaction(async (tx) => {
    await tx.groupMember.create({
      data: {
        groupId: group.id,
        userId,
        role: 'MEMBER',
      },
    });

    return MessageService.createSystemMessageInTx(tx, {
      groupId: group.id,
      senderId: userId,
      content: `${user?.name ?? 'A user'} joined the group`,
    });
  });

  if (io) {
    emitMessageNew(io, systemMessage);
  }

  return group;
};

const renameGroupInDb = async (req: Request) => {
  const groupId = req.params.groupId;
  if (typeof groupId !== 'string' || !groupId) {
    throw new AppError('Group ID is required', 400);
  }

  const { name } = req.body as RenameGroupInput;

  return prisma.group.update({
    where: { id: groupId },
    data: { name },
  });
};

const deleteGroupFromDb = async (req: Request) => {
  const groupId = req.params.groupId;
  if (typeof groupId !== 'string' || !groupId) {
    throw new AppError('Group ID is required', 400);
  }

  await prisma.$transaction(async (tx) => {
    await tx.message.deleteMany({ where: { groupId } });
    await tx.groupMember.deleteMany({ where: { groupId } });
    await tx.group.delete({ where: { id: groupId } });
  });

  return null;
};

const leaveGroupInDb = async (req: Request) => {
  const userId = getAuthenticatedUserId(req);
  const groupId = req.params.groupId;
  if (typeof groupId !== 'string' || !groupId) {
    throw new AppError('Group ID is required', 400);
  }

  const membership = await prisma.groupMember.findUnique({
    where: {
      groupId_userId: { groupId, userId },
    },
    select: { role: true },
  });

  if (!membership) {
    throw new AppError('You are not a member of this group', 403);
  }

  if (membership.role === 'ADMIN') {
    const otherAdminCount = await prisma.groupMember.count({
      where: {
        groupId,
        role: 'ADMIN',
        userId: { not: userId },
      },
    });

    if (otherAdminCount === 0) {
      throw new AppError(
        'Sole admin cannot leave the group; transfer admin role or delete the group first',
        400,
      );
    }
  }

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { name: true },
  });

  const systemMessage = await prisma.$transaction(async (tx) => {
    await tx.groupMember.delete({
      where: {
        groupId_userId: { groupId, userId },
      },
    });

    return MessageService.createSystemMessageInTx(tx, {
      groupId,
      senderId: userId,
      content: `${user?.name ?? 'A user'} left the group`,
    });
  });

  if (io) {
    emitMessageNew(io, systemMessage);
  }

  return null;
};

const transferAdminInDb = async (req: Request) => {
  const requesterId = getAuthenticatedUserId(req);
  const groupId = req.params.groupId;
  if (typeof groupId !== 'string' || !groupId) {
    throw new AppError('Group ID is required', 400);
  }

  const { userId: targetUserId } = req.body as TransferAdminInput;

  if (targetUserId === requesterId) {
    throw new AppError('Cannot transfer admin role to yourself', 400);
  }

  const targetMember = await prisma.groupMember.findUnique({
    where: {
      groupId_userId: { groupId, userId: targetUserId },
    },
    select: { id: true },
  });

  if (!targetMember) {
    throw new AppError('Target user is not a member of this group', 404);
  }

  await prisma.$transaction(async (tx) => {
    await tx.groupMember.update({
      where: {
        groupId_userId: { groupId, userId: targetUserId },
      },
      data: { role: 'ADMIN' },
    });

    await tx.groupMember.update({
      where: {
        groupId_userId: { groupId, userId: requesterId },
      },
      data: { role: 'MEMBER' },
    });
  });

  return null;
};

const removeMemberFromDb = async (req: Request) => {
  const requesterId = getAuthenticatedUserId(req);
  const groupId = req.params.groupId;
  const targetUserId = req.params.userId;
  if (
    typeof groupId !== 'string' ||
    !groupId ||
    typeof targetUserId !== 'string' ||
    !targetUserId
  ) {
    throw new AppError('Group ID and User ID are required', 400);
  }

  const targetMember = await prisma.groupMember.findUnique({
    where: {
      groupId_userId: { groupId, userId: targetUserId },
    },
    select: { role: true },
  });

  if (!targetMember) {
    throw new AppError('Target user is not a member of this group', 404);
  }

  if (targetMember.role === 'ADMIN') {
    throw new AppError(
      'Cannot remove the group admin; transfer admin role or delete the group first',
      400,
    );
  }

  const targetUser = await prisma.user.findUnique({
    where: { id: targetUserId },
    select: { name: true },
  });

  const systemMessage = await prisma.$transaction(async (tx) => {
    await tx.groupMember.delete({
      where: {
        groupId_userId: { groupId, userId: targetUserId },
      },
    });

    return MessageService.createSystemMessageInTx(tx, {
      groupId,
      senderId: requesterId,
      content: `${targetUser?.name ?? 'A user'} was removed from the group`,
    });
  });

  if (io) {
    const payload = {
      groupId,
      userId: targetUserId,
      message: systemMessage,
    };
    io.to(groupId).emit('member:removed', payload);
    io.to(targetUserId).emit('member:removed', payload);
    io.in(targetUserId).socketsLeave(groupId);
    emitMessageNew(io, systemMessage);
  }

  return null;
};

export const GroupService = {
  createGroupInDb,
  listUserGroupsFromDb,
  getGroupByIdFromDb,
  joinGroupInDb,
  renameGroupInDb,
  deleteGroupFromDb,
  leaveGroupInDb,
  transferAdminInDb,
  removeMemberFromDb,
};

import type { GroupRole } from '@prisma/client';
import type { NextFunction, Request, Response } from 'express';
import type { Socket } from 'socket.io';
import { prisma } from '../lib/prisma.js';
import { getSocketUserId } from '../modules/account/account.socket.js';
import { AppError } from '../utils/app_error.js';
import { getAuthenticatedUserId } from '../utils/identity.js';

export const verifyGroupMembership = async (
  groupId: string,
  userId: string,
  roles: GroupRole[] = [],
) => {
  if (!groupId) {
    throw new AppError('Group ID is required', 400);
  }

  const membership = await prisma.groupMember.findUnique({
    where: {
      groupId_userId: { groupId, userId },
    },
    select: { id: true, groupId: true, userId: true, role: true },
  });

  if (!membership) {
    throw new AppError('You are not a member of this group', 403);
  }

  if (roles.length && !roles.includes(membership.role)) {
    throw new AppError('You do not have permission to perform this action', 403);
  }

  return membership;
};

/**
 * Express middleware requiring the authenticated user to be a member of `:groupId`.
 * When `roles` are provided, also enforces one of those `GroupRole` values (e.g. `'ADMIN'`).
 */
const requireGroupMember = (...roles: GroupRole[]) => {
  return async (req: Request, _res: Response, next: NextFunction) => {
    try {
      const userId = getAuthenticatedUserId(req);
      const groupId = req.params.groupId;
      if (typeof groupId !== 'string' || !groupId) {
        throw new AppError('Group ID is required', 400);
      }

      await verifyGroupMembership(groupId, userId, roles);
      next();
    } catch (err) {
      next(err);
    }
  };
};

/**
 * Socket.IO helper requiring the authenticated socket user to be a member of `groupId`.
 * When `roles` are provided, also enforces one of those `GroupRole` values.
 */
export const requireSocketGroupMember = async (
  socket: Socket,
  groupId: string,
  roles: GroupRole[] = [],
) => {
  const userId = getSocketUserId(socket);
  return verifyGroupMembership(groupId, userId, roles);
};

export default requireGroupMember;

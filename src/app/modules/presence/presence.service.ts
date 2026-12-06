import { prisma } from '../../lib/prisma.js';

const userConnections = new Map<string, Set<string>>();

const trackSocketConnect = (userId: string, socketId: string) => {
  let sockets = userConnections.get(userId);
  if (!sockets) {
    sockets = new Set<string>();
    userConnections.set(userId, sockets);
  }
  const wasEmpty = sockets.size === 0;
  sockets.add(socketId);

  return {
    isFirstConnection: wasEmpty,
    count: sockets.size,
  };
};

const trackSocketDisconnect = (userId: string, socketId: string) => {
  const sockets = userConnections.get(userId);
  if (!sockets) {
    return { isLastConnection: false, count: 0 };
  }

  sockets.delete(socketId);
  const count = sockets.size;
  if (count === 0) {
    userConnections.delete(userId);
  }

  return {
    isLastConnection: count === 0,
    count,
  };
};

const isUserOnline = (userId: string): boolean => (userConnections.get(userId)?.size ?? 0) > 0;

const getConnectionCount = (userId: string): number => userConnections.get(userId)?.size ?? 0;

const getOnlineUserIds = (): string[] => Array.from(userConnections.keys());

const updateUserLastSeen = async (userId: string, seenAt: Date = new Date()) => {
  return prisma.user.update({
    where: { id: userId },
    data: { lastSeen: seenAt },
    select: { id: true, lastSeen: true },
  });
};

const getUserGroupIds = async (userId: string): Promise<string[]> => {
  const memberships = await prisma.groupMember.findMany({
    where: { userId },
    select: { groupId: true },
  });
  return memberships.map((membership) => membership.groupId);
};

export const PresenceService = {
  trackSocketConnect,
  trackSocketDisconnect,
  isUserOnline,
  getConnectionCount,
  getOnlineUserIds,
  updateUserLastSeen,
  getUserGroupIds,
};

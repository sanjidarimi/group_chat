import { beforeEach, describe, expect, it, vi } from 'vitest';

const mockGroupMemberFindUnique = vi.fn();
const mockGroupMemberFindMany = vi.fn();
const mockUserUpdate = vi.fn();

vi.mock('../../lib/prisma.js', () => ({
  prisma: {
    groupMember: {
      findUnique: mockGroupMemberFindUnique,
      findMany: mockGroupMemberFindMany,
    },
    user: {
      update: mockUserUpdate,
    },
  },
}));

const { PresenceService } = await import('./presence.service.js');
const { registerPresenceSocketHandlers } = await import('./presence.socket.js');

describe('PresenceService multi-connection tracking', () => {
  it('keeps user online until final socket disconnects', () => {
    const first = PresenceService.trackSocketConnect('u-1', 's-1');
    expect(first).toEqual({ isFirstConnection: true, count: 1 });
    expect(PresenceService.isUserOnline('u-1')).toBe(true);

    const second = PresenceService.trackSocketConnect('u-1', 's-2');
    expect(second).toEqual({ isFirstConnection: false, count: 2 });

    const d1 = PresenceService.trackSocketDisconnect('u-1', 's-1');
    expect(d1).toEqual({ isLastConnection: false, count: 1 });
    expect(PresenceService.isUserOnline('u-1')).toBe(true);

    const d2 = PresenceService.trackSocketDisconnect('u-1', 's-2');
    expect(d2).toEqual({ isLastConnection: true, count: 0 });
    expect(PresenceService.isUserOnline('u-1')).toBe(false);
  });
});

describe('Presence Socket.IO handlers (typing & presence:update)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockUserUpdate.mockResolvedValue({ id: 'u-2', lastSeen: new Date() });
    mockGroupMemberFindMany.mockResolvedValue([{ groupId: 'group-1' }]);
  });

  it('emits typing:update via socket.to(groupId) excluding typer', async () => {
    const handlers: Record<string, (...args: unknown[]) => unknown> = {};
    const mockRoomEmit = vi.fn();
    const mockIoServer = { to: vi.fn(() => ({ emit: vi.fn() })) };
    const mockSocket = {
      id: 's-10',
      data: { user: { userId: 'u-2', email: 'b@b.com' } },
      to: vi.fn(() => ({ emit: mockRoomEmit })),
      on: vi.fn((event: string, cb: (...args: unknown[]) => unknown) => {
        handlers[event] = cb;
      }),
    };

    registerPresenceSocketHandlers(
      mockIoServer as unknown as Parameters<typeof registerPresenceSocketHandlers>[0],
      mockSocket as unknown as Parameters<typeof registerPresenceSocketHandlers>[1],
    );

    mockGroupMemberFindUnique.mockResolvedValue({
      id: 'gm-1',
      groupId: 'group-1',
      userId: 'u-2',
      role: 'MEMBER',
    });

    const startAck = vi.fn();
    await handlers['typing:start']({ groupId: 'group-1' }, startAck);
    expect(mockSocket.to).toHaveBeenCalledWith('group-1');
    expect(mockRoomEmit).toHaveBeenCalledWith('typing:update', {
      groupId: 'group-1',
      userId: 'u-2',
      isTyping: true,
    });
    expect(startAck).toHaveBeenCalledWith({ success: true, data: {} });

    const stopAck = vi.fn();
    await handlers['typing:stop']({ groupId: 'group-1' }, stopAck);
    expect(mockRoomEmit).toHaveBeenCalledWith('typing:update', {
      groupId: 'group-1',
      userId: 'u-2',
      isTyping: false,
    });

    handlers['disconnect']();
  });
});

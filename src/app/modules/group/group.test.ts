import { beforeEach, describe, expect, it, vi } from 'vitest';
import express from 'express';
import jwt from 'jsonwebtoken';
import request from 'supertest';

const TEST_SECRET = 'test-secret-key-that-is-at-least-32-chars-long';

vi.mock('../../configs/index.js', () => ({
  configs: {
    env: 'test',
    is_production: false,
    is_test: true,
    bcrypt_salt_rounds: 4,
    jwt: {
      access_token: TEST_SECRET,
      access_expires: '15m',
      refresh_expires_days: 30,
      reset_secret: TEST_SECRET,
      reset_expires: '15m',
      verified_token: TEST_SECRET,
      front_end_url: 'http://localhost:3000',
    },
    swagger_config: {
      development_base_url: 'http://localhost:5000',
      production_base_url: '',
    },
  },
}));

const mockUserFindUnique = vi.fn();
const mockGroupFindUnique = vi.fn();
const mockGroupCreate = vi.fn();
const mockGroupUpdate = vi.fn();
const mockGroupDelete = vi.fn();
const mockGroupMemberFindUnique = vi.fn();
const mockGroupMemberFindMany = vi.fn();
const mockGroupMemberCreate = vi.fn();
const mockGroupMemberUpdate = vi.fn();
const mockGroupMemberDelete = vi.fn();
const mockGroupMemberDeleteMany = vi.fn();
const mockGroupMemberCount = vi.fn();
const mockMessageCreate = vi.fn();
const mockMessageDeleteMany = vi.fn();
const mockTransaction = vi.fn();

vi.mock('../../lib/prisma.js', () => ({
  prisma: {
    user: { findUnique: mockUserFindUnique },
    group: {
      findUnique: mockGroupFindUnique,
      create: mockGroupCreate,
      update: mockGroupUpdate,
      delete: mockGroupDelete,
    },
    groupMember: {
      findUnique: mockGroupMemberFindUnique,
      findMany: mockGroupMemberFindMany,
      create: mockGroupMemberCreate,
      update: mockGroupMemberUpdate,
      delete: mockGroupMemberDelete,
      deleteMany: mockGroupMemberDeleteMany,
      count: mockGroupMemberCount,
    },
    message: {
      create: mockMessageCreate,
      deleteMany: mockMessageDeleteMany,
    },
    $transaction: mockTransaction,
  },
}));

const mockEmit = vi.fn();
const mockSocketsLeave = vi.fn();
const mockIoTo = vi.fn(() => ({ emit: mockEmit }));
const mockIoIn = vi.fn(() => ({ socketsLeave: mockSocketsLeave }));

vi.mock('../../lib/socket.js', () => ({
  io: {
    to: mockIoTo,
    in: mockIoIn,
  },
}));

const { default: appRouter } = await import('../../../routes.js');
const { registerGroupSocketHandlers } = await import('./group.socket.js');
const { default: globalErrorHandler } = await import('../../middlewares/global_error_handler.js');

const createTestApp = () => {
  const app = express();
  app.use(express.json());
  app.use('/api', appRouter);
  app.use(globalErrorHandler);
  return app;
};

const signToken = (userId = 'user-1', email = 'a@b.com') =>
  jwt.sign({ userId, email }, TEST_SECRET, { algorithm: 'HS256', expiresIn: '15m' });

describe('Group REST endpoints & role enforcement', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockUserFindUnique.mockResolvedValue({ id: 'user-1', name: 'Alice', email: 'a@b.com' });
    mockTransaction.mockImplementation(async (cb: (tx: unknown) => Promise<unknown>) =>
      cb({
        group: { create: mockGroupCreate, delete: mockGroupDelete },
        groupMember: {
          create: mockGroupMemberCreate,
          update: mockGroupMemberUpdate,
          delete: mockGroupMemberDelete,
          deleteMany: mockGroupMemberDeleteMany,
        },
        message: { create: mockMessageCreate, deleteMany: mockMessageDeleteMany },
      }),
    );
  });

  it('POST /api/groups creates group and ADMIN GroupMember', async () => {
    mockGroupCreate.mockImplementation(async ({ data }: { data: Record<string, unknown> }) => ({
      id: 'group-1',
      ...data,
      createdAt: new Date('2026-12-06T00:00:00.000Z'),
    }));

    const res = await request(createTestApp())
      .post('/api/groups')
      .set('Authorization', `Bearer ${signToken()}`)
      .send({ name: 'Core Team' });

    expect(res.status).toBe(201);
    expect(res.body.data.name).toBe('Core Team');
    expect(mockGroupMemberCreate).toHaveBeenCalledWith({
      data: { groupId: 'group-1', userId: 'user-1', role: 'ADMIN' },
    });
  });

  it('GET /api/groups/:groupId rejects non-members with 403', async () => {
    mockGroupMemberFindUnique.mockResolvedValueOnce(null);

    const res = await request(createTestApp())
      .get('/api/groups/group-1')
      .set('Authorization', `Bearer ${signToken()}`);

    expect(res.status).toBe(403);
    expect(res.body.message).toBe('You are not a member of this group');
  });

  it('PATCH /api/groups/:groupId rejects MEMBER with 403 and allows ADMIN', async () => {
    mockGroupMemberFindUnique.mockResolvedValueOnce({
      id: 'gm-1',
      groupId: 'group-1',
      userId: 'user-1',
      role: 'MEMBER',
    });

    const memberRes = await request(createTestApp())
      .patch('/api/groups/group-1')
      .set('Authorization', `Bearer ${signToken()}`)
      .send({ name: 'Renamed' });
    expect(memberRes.status).toBe(403);

    mockGroupMemberFindUnique.mockResolvedValueOnce({
      id: 'gm-1',
      groupId: 'group-1',
      userId: 'user-1',
      role: 'ADMIN',
    });
    mockGroupUpdate.mockResolvedValueOnce({ id: 'group-1', name: 'Renamed' });

    const adminRes = await request(createTestApp())
      .patch('/api/groups/group-1')
      .set('Authorization', `Bearer ${signToken()}`)
      .send({ name: 'Renamed' });
    expect(adminRes.status).toBe(200);
    expect(adminRes.body.data.name).toBe('Renamed');
  });

  it('POST /api/groups/join creates MEMBER, SYSTEM message, and emits message:new', async () => {
    mockGroupFindUnique.mockResolvedValueOnce({
      id: 'group-1',
      name: 'Core Team',
      inviteCode: 'inv-123',
    });
    mockGroupMemberFindUnique.mockResolvedValueOnce(null);
    mockMessageCreate.mockResolvedValueOnce({
      id: 'msg-1',
      groupId: 'group-1',
      senderId: 'user-1',
      content: 'Alice joined the group',
      type: 'SYSTEM',
      createdAt: new Date('2026-12-06T00:00:00.000Z'),
      sender: { id: 'user-1', name: 'Alice', email: 'a@b.com' },
    });

    const res = await request(createTestApp())
      .post('/api/groups/join')
      .set('Authorization', `Bearer ${signToken()}`)
      .send({ inviteCode: 'inv-123' });

    expect(res.status).toBe(200);
    expect(mockGroupMemberCreate).toHaveBeenCalledWith({
      data: { groupId: 'group-1', userId: 'user-1', role: 'MEMBER' },
    });
    expect(mockIoTo).toHaveBeenCalledWith('group-1');
    expect(mockEmit).toHaveBeenCalledWith(
      'message:new',
      expect.objectContaining({
        sender: { id: 'user-1', name: 'Alice', email: 'a@b.com' },
      }),
    );
  });

  it('POST /api/groups/:groupId/leave rejects sole ADMIN with 400', async () => {
    mockGroupMemberFindUnique
      .mockResolvedValueOnce({ id: 'gm-1', groupId: 'group-1', userId: 'user-1', role: 'ADMIN' })
      .mockResolvedValueOnce({ role: 'ADMIN' });
    mockGroupMemberCount.mockResolvedValueOnce(0);

    const res = await request(createTestApp())
      .post('/api/groups/group-1/leave')
      .set('Authorization', `Bearer ${signToken()}`);

    expect(res.status).toBe(400);
  });

  it('DELETE /api/groups/:groupId/members/:userId removes member and forces socketsLeave', async () => {
    mockGroupMemberFindUnique
      .mockResolvedValueOnce({ id: 'gm-1', groupId: 'group-1', userId: 'user-1', role: 'ADMIN' })
      .mockResolvedValueOnce({ role: 'MEMBER' });
    mockUserFindUnique.mockResolvedValue({ id: 'user-1', name: 'Bob', email: 'a@b.com' });
    mockMessageCreate.mockResolvedValueOnce({
      id: 'msg-2',
      groupId: 'group-1',
      senderId: 'user-1',
      content: 'Bob was removed from the group',
      type: 'SYSTEM',
      createdAt: new Date('2026-12-06T00:00:00.000Z'),
      sender: { id: 'user-1', name: 'Alice', email: 'a@b.com' },
    });

    const res = await request(createTestApp())
      .delete('/api/groups/group-1/members/user-2')
      .set('Authorization', `Bearer ${signToken()}`);

    expect(res.status).toBe(200);
    expect(mockIoIn).toHaveBeenCalledWith('user-2');
    expect(mockSocketsLeave).toHaveBeenCalledWith('group-1');
  });
});

describe('Group Socket.IO handlers (group:join / group:leave)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('group:join verifies membership and joins room, group:leave leaves room', async () => {
    const handlers: Record<string, (payload: unknown, ack?: unknown) => Promise<void>> = {};
    const mockSocket = {
      data: { user: { userId: 'user-1', email: 'a@b.com' } },
      join: vi.fn(),
      leave: vi.fn(),
      on: vi.fn((event: string, cb: (payload: unknown, ack?: unknown) => Promise<void>) => {
        handlers[event] = cb;
      }),
    };

    registerGroupSocketHandlers(
      mockSocket as unknown as Parameters<typeof registerGroupSocketHandlers>[0],
    );

    mockGroupMemberFindUnique.mockResolvedValueOnce(null);
    const failAck = vi.fn();
    await handlers['group:join']({ groupId: 'group-1' }, failAck);
    expect(failAck).toHaveBeenCalledWith({
      success: false,
      message: 'You are not a member of this group',
    });
    expect(mockSocket.join).not.toHaveBeenCalled();

    mockGroupMemberFindUnique.mockResolvedValueOnce({
      id: 'gm-1',
      groupId: 'group-1',
      userId: 'user-1',
      role: 'MEMBER',
    });
    const joinAck = vi.fn();
    await handlers['group:join']({ groupId: 'group-1' }, joinAck);
    expect(mockSocket.join).toHaveBeenCalledWith('group-1');
    expect(joinAck).toHaveBeenCalledWith({ success: true, data: {} });

    const leaveAck = vi.fn();
    await handlers['group:leave']({ groupId: 'group-1' }, leaveAck);
    expect(mockSocket.leave).toHaveBeenCalledWith('group-1');
    expect(leaveAck).toHaveBeenCalledWith({ success: true, data: {} });
  });
});

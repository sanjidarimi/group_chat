import { Prisma } from '@prisma/client';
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
const mockGroupMemberFindUnique = vi.fn();
const mockMessageCreate = vi.fn();
const mockMessageFindMany = vi.fn();
const mockMessageFindUnique = vi.fn();
const mockMessageUpdate = vi.fn();
const mockMessageDelete = vi.fn();

vi.mock('../../lib/prisma.js', () => ({
  prisma: {
    user: { findUnique: mockUserFindUnique },
    groupMember: { findUnique: mockGroupMemberFindUnique },
    message: {
      create: mockMessageCreate,
      findMany: mockMessageFindMany,
      findUnique: mockMessageFindUnique,
      update: mockMessageUpdate,
      delete: mockMessageDelete,
    },
  },
}));

const mockEmit = vi.fn();
const mockIoTo = vi.fn(() => ({ emit: mockEmit }));

vi.mock('../../lib/socket.js', () => ({
  io: { to: mockIoTo },
}));

const { default: appRouter } = await import('../../../routes.js');
const { registerMessageSocketHandlers } = await import('./message.socket.js');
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

describe('Message pagination & P2023 error handling', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockUserFindUnique.mockResolvedValue({ id: 'user-1', email: 'a@b.com' });
    mockGroupMemberFindUnique.mockResolvedValue({
      id: 'gm-1',
      groupId: 'group-1',
      userId: 'user-1',
      role: 'MEMBER',
    });
    mockIoTo.mockReturnValue({ emit: mockEmit });
  });

  it('GET /api/groups/:groupId/messages returns paginated history with nextCursor', async () => {
    mockGroupMemberFindUnique.mockResolvedValueOnce({
      id: 'gm-1',
      groupId: 'group-1',
      userId: 'user-1',
      role: 'MEMBER',
    });
    mockMessageFindMany.mockResolvedValueOnce([
      { id: 'm3', content: '3' },
      { id: 'm2', content: '2' },
      { id: 'm1', content: '1' },
    ]);

    const res = await request(createTestApp())
      .get('/api/groups/group-1/messages?limit=2')
      .set('Authorization', `Bearer ${signToken()}`);

    expect(res.status).toBe(200);
    expect(res.body.data.messages).toHaveLength(2);
    expect(res.body.data.nextCursor).toBe('m2');
    expect(res.body.data.hasMore).toBe(true);
  });

  it('maps Prisma P2023 (invalid ObjectId) to 400 Invalid ID format', async () => {
    mockGroupMemberFindUnique.mockRejectedValueOnce(
      new Prisma.PrismaClientKnownRequestError('Malformed ObjectID', {
        code: 'P2023',
        clientVersion: '6.0.0',
      }),
    );

    const res = await request(createTestApp())
      .get('/api/groups/bad-id/messages')
      .set('Authorization', `Bearer ${signToken()}`);

    expect(res.status).toBe(400);
    expect(res.body.message).toBe('Invalid ID format');
  });
});

describe('Message REST CRUD endpoints', () => {
  const authHeader = () => `Bearer ${signToken()}`;
  const sender = { id: 'user-1', name: 'Alice', email: 'a@b.com' };

  beforeEach(() => {
    vi.clearAllMocks();
    mockUserFindUnique.mockResolvedValue({ id: 'user-1', email: 'a@b.com' });
    mockGroupMemberFindUnique.mockResolvedValue({
      id: 'gm-1',
      groupId: 'group-1',
      userId: 'user-1',
      role: 'MEMBER',
    });
    mockIoTo.mockReturnValue({ emit: mockEmit });
  });

  it('POST /api/groups/:groupId/messages creates a message and emits message:new', async () => {
    mockMessageCreate.mockResolvedValueOnce({
      id: 'msg-1',
      groupId: 'group-1',
      senderId: 'user-1',
      content: 'Hello world',
      type: 'TEXT',
      sender,
    });

    const res = await request(createTestApp())
      .post('/api/groups/group-1/messages')
      .set('Authorization', authHeader())
      .send({ content: 'Hello world' });

    expect(res.status).toBe(201);
    expect(res.body.data.senderId).toBe('user-1');
    expect(mockMessageCreate).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          groupId: 'group-1',
          senderId: 'user-1',
          content: 'Hello world',
        }),
      }),
    );
    expect(mockIoTo).toHaveBeenCalledWith('group-1');
    expect(mockEmit).toHaveBeenCalledWith('message:new', expect.objectContaining({ sender }));
  });

  it('POST rejects non-members and invalid content', async () => {
    mockGroupMemberFindUnique.mockResolvedValueOnce(null);
    const forbidden = await request(createTestApp())
      .post('/api/groups/group-1/messages')
      .set('Authorization', authHeader())
      .send({ content: 'Hello' });

    expect(forbidden.status).toBe(403);
    expect(mockMessageCreate).not.toHaveBeenCalled();

    const invalid = await request(createTestApp())
      .post('/api/groups/group-1/messages')
      .set('Authorization', authHeader())
      .send({ content: '   ' });

    expect(invalid.status).toBe(400);
    expect(mockMessageCreate).not.toHaveBeenCalled();
  });

  it('PATCH /api/groups/:groupId/messages/:messageId updates the sender message', async () => {
    mockMessageFindUnique.mockResolvedValueOnce({
      id: 'msg-1',
      groupId: 'group-1',
      senderId: 'user-1',
      type: 'TEXT',
    });
    mockMessageUpdate.mockResolvedValueOnce({
      id: 'msg-1',
      groupId: 'group-1',
      senderId: 'user-1',
      content: 'Edited',
      type: 'TEXT',
      sender,
    });

    const res = await request(createTestApp())
      .patch('/api/groups/group-1/messages/msg-1')
      .set('Authorization', authHeader())
      .send({ content: 'Edited' });

    expect(res.status).toBe(200);
    expect(res.body.data.content).toBe('Edited');
    expect(mockEmit).toHaveBeenCalledWith('message:updated', expect.objectContaining({ sender }));
  });

  it('PATCH rejects non-senders, SYSTEM messages and cross-group messages', async () => {
    mockMessageFindUnique.mockResolvedValueOnce({
      id: 'msg-1',
      groupId: 'group-1',
      senderId: 'user-2',
      type: 'TEXT',
    });
    const forbidden = await request(createTestApp())
      .patch('/api/groups/group-1/messages/msg-1')
      .set('Authorization', authHeader())
      .send({ content: 'Edited' });
    expect(forbidden.status).toBe(403);

    mockMessageFindUnique.mockResolvedValueOnce({
      id: 'msg-2',
      groupId: 'group-1',
      senderId: 'user-1',
      type: 'SYSTEM',
    });
    const system = await request(createTestApp())
      .patch('/api/groups/group-1/messages/msg-2')
      .set('Authorization', authHeader())
      .send({ content: 'Edited' });
    expect(system.status).toBe(400);

    mockMessageFindUnique.mockResolvedValueOnce({
      id: 'msg-3',
      groupId: 'group-2',
      senderId: 'user-1',
      type: 'TEXT',
    });
    const crossGroup = await request(createTestApp())
      .patch('/api/groups/group-1/messages/msg-3')
      .set('Authorization', authHeader())
      .send({ content: 'Edited' });
    expect(crossGroup.status).toBe(404);

    expect(mockMessageUpdate).not.toHaveBeenCalled();
  });

  it('DELETE /api/groups/:groupId/messages/:messageId deletes for the sender', async () => {
    mockMessageFindUnique.mockResolvedValueOnce({
      id: 'msg-1',
      groupId: 'group-1',
      senderId: 'user-1',
      type: 'TEXT',
    });
    mockMessageDelete.mockResolvedValueOnce({ id: 'msg-1', groupId: 'group-1' });

    const res = await request(createTestApp())
      .delete('/api/groups/group-1/messages/msg-1')
      .set('Authorization', authHeader());

    expect(res.status).toBe(200);
    expect(res.body.data).toBeNull();
    expect(mockEmit).toHaveBeenCalledWith('message:deleted', {
      messageId: 'msg-1',
      groupId: 'group-1',
    });
  });

  it('DELETE allows a group ADMIN to delete another member message', async () => {
    mockGroupMemberFindUnique.mockResolvedValue({
      id: 'gm-1',
      groupId: 'group-1',
      userId: 'user-1',
      role: 'ADMIN',
    });
    mockMessageFindUnique.mockResolvedValueOnce({
      id: 'msg-1',
      groupId: 'group-1',
      senderId: 'user-2',
      type: 'TEXT',
    });
    mockMessageDelete.mockResolvedValueOnce({ id: 'msg-1', groupId: 'group-1' });

    const res = await request(createTestApp())
      .delete('/api/groups/group-1/messages/msg-1')
      .set('Authorization', authHeader());

    expect(res.status).toBe(200);
    expect(mockMessageDelete).toHaveBeenCalled();
  });

  it('DELETE rejects a non-sender MEMBER and missing messages', async () => {
    mockMessageFindUnique.mockResolvedValueOnce({
      id: 'msg-1',
      groupId: 'group-1',
      senderId: 'user-2',
      type: 'TEXT',
    });
    const forbidden = await request(createTestApp())
      .delete('/api/groups/group-1/messages/msg-1')
      .set('Authorization', authHeader());
    expect(forbidden.status).toBe(403);
    expect(mockMessageDelete).not.toHaveBeenCalled();

    mockMessageFindUnique.mockResolvedValueOnce(null);
    const missing = await request(createTestApp())
      .delete('/api/groups/group-1/messages/msg-404')
      .set('Authorization', authHeader());
    expect(missing.status).toBe(404);
    expect(mockMessageDelete).not.toHaveBeenCalled();
  });
});

describe('Message Socket.IO handler (message:send & message:new)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('rejects empty or >1000 char messages and skips broadcast on DB error', async () => {
    const handlers: Record<string, (payload: unknown, ack?: unknown) => Promise<void>> = {};
    const mockEmit = vi.fn();
    const mockIoServer = { to: vi.fn(() => ({ emit: mockEmit })) };
    const mockSocket = {
      data: { user: { userId: 'user-1', email: 'a@b.com' } },
      on: vi.fn((event: string, cb: (payload: unknown, ack?: unknown) => Promise<void>) => {
        handlers[event] = cb;
      }),
    };

    registerMessageSocketHandlers(
      mockIoServer as unknown as Parameters<typeof registerMessageSocketHandlers>[0],
      mockSocket as unknown as Parameters<typeof registerMessageSocketHandlers>[1],
    );

    const emptyAck = vi.fn();
    await handlers['message:send']({ groupId: 'group-1', content: '   ' }, emptyAck);
    expect(emptyAck).toHaveBeenCalledWith(expect.objectContaining({ success: false }));

    const longAck = vi.fn();
    await handlers['message:send']({ groupId: 'group-1', content: 'a'.repeat(1001) }, longAck);
    expect(longAck).toHaveBeenCalledWith(expect.objectContaining({ success: false }));

    mockGroupMemberFindUnique.mockResolvedValueOnce({
      id: 'gm-1',
      groupId: 'group-1',
      userId: 'user-1',
      role: 'MEMBER',
    });
    mockMessageCreate.mockRejectedValueOnce(new Error('DB write failed'));
    const dbErrAck = vi.fn();
    await handlers['message:send']({ groupId: 'group-1', content: 'Hello' }, dbErrAck);
    expect(mockEmit).not.toHaveBeenCalled();
    expect(dbErrAck).toHaveBeenCalledWith({ success: false, message: 'Failed to send message' });
  });

  it('persists TEXT message and broadcasts message:new with { message, sender }', async () => {
    const handlers: Record<string, (payload: unknown, ack?: unknown) => Promise<void>> = {};
    const mockEmit = vi.fn();
    const mockIoServer = { to: vi.fn(() => ({ emit: mockEmit })) };
    const mockSocket = {
      data: { user: { userId: 'user-1', email: 'a@b.com' } },
      on: vi.fn((event: string, cb: (payload: unknown, ack?: unknown) => Promise<void>) => {
        handlers[event] = cb;
      }),
    };

    registerMessageSocketHandlers(
      mockIoServer as unknown as Parameters<typeof registerMessageSocketHandlers>[0],
      mockSocket as unknown as Parameters<typeof registerMessageSocketHandlers>[1],
    );

    mockGroupMemberFindUnique.mockResolvedValueOnce({
      id: 'gm-1',
      groupId: 'group-1',
      userId: 'user-1',
      role: 'MEMBER',
    });
    mockMessageCreate.mockResolvedValueOnce({
      id: 'msg-1',
      groupId: 'group-1',
      senderId: 'user-1',
      content: 'Hello world',
      type: 'TEXT',
      createdAt: new Date('2026-12-06T00:00:00.000Z'),
      sender: { id: 'user-1', name: 'Alice', email: 'a@b.com' },
    });

    const ack = vi.fn();
    await handlers['message:send']({ groupId: 'group-1', content: 'Hello world' }, ack);

    expect(mockIoServer.to).toHaveBeenCalledWith('group-1');
    expect(mockEmit).toHaveBeenCalledWith('message:new', {
      message: {
        id: 'msg-1',
        groupId: 'group-1',
        senderId: 'user-1',
        content: 'Hello world',
        type: 'TEXT',
        createdAt: new Date('2026-12-06T00:00:00.000Z'),
      },
      sender: { id: 'user-1', name: 'Alice', email: 'a@b.com' },
    });
    expect(ack).toHaveBeenCalledWith(expect.objectContaining({ success: true }));
  });
});

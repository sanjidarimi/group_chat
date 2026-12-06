import { describe, expect, it, vi, beforeEach } from 'vitest';
import bcrypt from 'bcrypt';
import express from 'express';
import request from 'supertest';
import jwt from 'jsonwebtoken';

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
const mockUserCreate = vi.fn();
const mockUserUpdate = vi.fn();

vi.mock('../../lib/prisma.js', () => ({
  prisma: {
    user: {
      findUnique: mockUserFindUnique,
      create: mockUserCreate,
      update: mockUserUpdate,
    },
  },
}));

const { default: accountRoute } = await import('./account.route.js');
const { default: appRouter } = await import('../../../routes.js');
const { loginSchema } = await import('./account.validation.js');
const { hashPassword, comparePassword } = await import('../../utils/password.js');
const { getAuthenticatedUserId } = await import('../../utils/identity.js');
const { socketAuthMiddleware, getSocketUserId } = await import('./account.socket.js');
const { default: globalErrorHandler } = await import('../../middlewares/global_error_handler.js');

const createTestApp = () => {
  const app = express();
  app.use(express.json());
  app.use('/api/auth', accountRoute);
  app.use(globalErrorHandler);
  return app;
};

describe('POST /api/auth/login', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('validates loginSchema for valid and invalid inputs', () => {
    expect(loginSchema.safeParse({ email: 'a@b.com', password: 'secret' }).success).toBe(true);
    expect(loginSchema.safeParse({ email: 'not-an-email', password: 'secret' }).success).toBe(
      false,
    );
    expect(loginSchema.safeParse({ email: 'a@b.com', password: '' }).success).toBe(false);
  });

  it('authenticates valid credentials, issues a signed JWT, and excludes password', async () => {
    const hashedPassword = await bcrypt.hash('StrongPass123', 4);
    mockUserFindUnique.mockResolvedValue({
      id: 'user-123',
      name: 'John Doe',
      email: 'john@example.com',
      password: hashedPassword,
      lastSeen: null,
      createdAt: new Date('2026-12-06T00:00:00.000Z'),
    });

    const app = createTestApp();
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'john@example.com', password: 'StrongPass123' });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.accessToken).toBeTypeOf('string');
    expect(res.body.data.user).toEqual({
      id: 'user-123',
      name: 'John Doe',
      email: 'john@example.com',
      lastSeen: null,
      createdAt: '2026-12-06T00:00:00.000Z',
    });
    expect(res.body.data.user.password).toBeUndefined();

    const decoded = jwt.verify(res.body.data.accessToken, TEST_SECRET) as jwt.JwtPayload;
    expect(decoded.userId).toBe('user-123');
    expect(decoded.email).toBe('john@example.com');
  });

  it('returns identical 401 error for unknown email and wrong password', async () => {
    const hashedPassword = await bcrypt.hash('StrongPass123', 4);
    const app = createTestApp();

    mockUserFindUnique.mockResolvedValueOnce(null);
    const unknownRes = await request(app)
      .post('/api/auth/login')
      .send({ email: 'missing@example.com', password: 'StrongPass123' });

    mockUserFindUnique.mockResolvedValueOnce({
      id: 'user-123',
      name: 'John Doe',
      email: 'john@example.com',
      password: hashedPassword,
      lastSeen: null,
      createdAt: new Date('2026-12-06T00:00:00.000Z'),
    });
    const wrongPwRes = await request(app)
      .post('/api/auth/login')
      .send({ email: 'john@example.com', password: 'WrongPassword' });

    expect(unknownRes.status).toBe(401);
    expect(wrongPwRes.status).toBe(401);
    expect(unknownRes.body.message).toBe('Invalid email or password');
    expect(wrongPwRes.body.message).toBe('Invalid email or password');
  });

  it('returns 400 when request body fails Zod validation', async () => {
    const app = createTestApp();
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'invalid-email', password: '' });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });
});

describe('GET /api/auth/me', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('returns 401 when Authorization header is missing', async () => {
    const app = createTestApp();
    const res = await request(app).get('/api/auth/me');

    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it('returns 401 when Bearer token is invalid', async () => {
    const app = createTestApp();
    const res = await request(app)
      .get('/api/auth/me')
      .set('Authorization', 'Bearer invalid.jwt.token');

    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it('returns authenticated user profile excluding password for valid Bearer token', async () => {
    const token = jwt.sign({ userId: 'user-123', email: 'john@example.com' }, TEST_SECRET, {
      algorithm: 'HS256',
      expiresIn: '15m',
    });

    mockUserFindUnique
      .mockResolvedValueOnce({ id: 'user-123', email: 'john@example.com' })
      .mockResolvedValueOnce({
        id: 'user-123',
        name: 'John Doe',
        email: 'john@example.com',
        lastSeen: null,
        createdAt: new Date('2026-12-06T00:00:00.000Z'),
      });

    const app = createTestApp();
    const res = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toEqual({
      id: 'user-123',
      name: 'John Doe',
      email: 'john@example.com',
      lastSeen: null,
      createdAt: '2026-12-06T00:00:00.000Z',
    });
    expect(res.body.data.password).toBeUndefined();
  });
});

describe('Password helper & PATCH /api/auth/change-password', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('hashes and verifies passwords with configured bcrypt salt rounds', async () => {
    const hash = await hashPassword('SecretPass123');
    expect(hash).not.toBe('SecretPass123');
    expect(hash.startsWith('$2b$04$')).toBe(true);
    expect(await comparePassword('SecretPass123', hash)).toBe(true);
    expect(await comparePassword('WrongPass', hash)).toBe(false);
  });

  it('changes password when currentPassword matches and stores a bcrypt hash', async () => {
    const token = jwt.sign({ userId: 'user-123', email: 'john@example.com' }, TEST_SECRET, {
      algorithm: 'HS256',
      expiresIn: '15m',
    });
    const oldHash = await hashPassword('OldPass123');

    mockUserFindUnique
      .mockResolvedValueOnce({ id: 'user-123', email: 'john@example.com' })
      .mockResolvedValueOnce({ id: 'user-123', password: oldHash });
    mockUserUpdate.mockResolvedValueOnce({ id: 'user-123' });

    const app = createTestApp();
    const res = await request(app)
      .patch('/api/auth/change-password')
      .set('Authorization', `Bearer ${token}`)
      .send({ currentPassword: 'OldPass123', newPassword: 'NewPass456' });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(mockUserUpdate).toHaveBeenCalledTimes(1);
    const updatedPassword = mockUserUpdate.mock.calls[0][0].data.password as string;
    expect(updatedPassword).not.toBe('NewPass456');
    expect(await comparePassword('NewPass456', updatedPassword)).toBe(true);
  });

  it('returns 401 when currentPassword is incorrect', async () => {
    const token = jwt.sign({ userId: 'user-123', email: 'john@example.com' }, TEST_SECRET, {
      algorithm: 'HS256',
      expiresIn: '15m',
    });
    const oldHash = await hashPassword('OldPass123');

    mockUserFindUnique
      .mockResolvedValueOnce({ id: 'user-123', email: 'john@example.com' })
      .mockResolvedValueOnce({ id: 'user-123', password: oldHash });

    const app = createTestApp();
    const res = await request(app)
      .patch('/api/auth/change-password')
      .set('Authorization', `Bearer ${token}`)
      .send({ currentPassword: 'WrongPassword', newPassword: 'NewPass456' });

    expect(res.status).toBe(401);
    expect(mockUserUpdate).not.toHaveBeenCalled();
  });
});

describe('socketAuthMiddleware', () => {
  const createMockSocket = (token?: string) =>
    ({
      handshake: { auth: token !== undefined ? { token } : {} },
      data: {},
    }) as Parameters<typeof socketAuthMiddleware>[0];

  it('attaches socket.data.user and calls next() for a valid JWT', () => {
    const token = jwt.sign({ userId: 'user-123', email: 'john@example.com' }, TEST_SECRET, {
      algorithm: 'HS256',
      expiresIn: '15m',
    });
    const socket = createMockSocket(token);
    const next = vi.fn();

    socketAuthMiddleware(socket, next);

    expect(next).toHaveBeenCalledWith();
    expect(socket.data.user).toEqual({
      userId: 'user-123',
      email: 'john@example.com',
    });
  });

  it('rejects connection when token is missing', () => {
    const socket = createMockSocket();
    const next = vi.fn();

    socketAuthMiddleware(socket, next);

    expect(next).toHaveBeenCalledTimes(1);
    expect(next.mock.calls[0][0]).toBeInstanceOf(Error);
    expect(socket.data.user).toBeUndefined();
  });

  it('rejects connection when token is invalid', () => {
    const socket = createMockSocket('invalid.jwt.token');
    const next = vi.fn();

    socketAuthMiddleware(socket, next);

    expect(next).toHaveBeenCalledTimes(1);
    expect(next.mock.calls[0][0]).toBeInstanceOf(Error);
    expect(socket.data.user).toBeUndefined();
  });

  it('rejects connection when token is expired', () => {
    const expiredToken = jwt.sign({ userId: 'user-123', email: 'john@example.com' }, TEST_SECRET, {
      algorithm: 'HS256',
      expiresIn: '-10s',
    });
    const socket = createMockSocket(expiredToken);
    const next = vi.fn();

    socketAuthMiddleware(socket, next);

    expect(next).toHaveBeenCalledTimes(1);
    expect(next.mock.calls[0][0]).toBeInstanceOf(Error);
    expect(socket.data.user).toBeUndefined();
  });
});

describe('REST auth middleware (/api router protection)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const createRouterTestApp = () => {
    const app = express();
    app.use(express.json());
    app.use('/api', appRouter);
    app.use(globalErrorHandler);
    return app;
  };

  it('allows POST /api/auth/register and POST /api/auth/login without Authorization header', async () => {
    const app = createRouterTestApp();

    const registerRes = await request(app).post('/api/auth/register').send({});
    expect(registerRes.status).toBe(400);

    const loginRes = await request(app).post('/api/auth/login').send({});
    expect(loginRes.status).toBe(400);
  });

  it('rejects protected /api routes with 401 when Bearer token is missing, malformed, or expired', async () => {
    const app = createRouterTestApp();

    const missingRes = await request(app).get('/api/protected-resource');
    expect(missingRes.status).toBe(401);

    const emptyBearerRes = await request(app)
      .get('/api/protected-resource')
      .set('Authorization', 'Bearer   ');
    expect(emptyBearerRes.status).toBe(401);

    const malformedRes = await request(app)
      .get('/api/protected-resource')
      .set('Authorization', 'Bearer not-a-jwt');
    expect(malformedRes.status).toBe(401);

    const expiredToken = jwt.sign({ userId: 'user-123', email: 'john@example.com' }, TEST_SECRET, {
      algorithm: 'HS256',
      expiresIn: '-10s',
    });
    const expiredRes = await request(app)
      .get('/api/protected-resource')
      .set('Authorization', `Bearer ${expiredToken}`);
    expect(expiredRes.status).toBe(401);
  });

  it('attaches userId to req.user on valid Bearer token', async () => {
    const token = jwt.sign({ userId: 'user-123', email: 'john@example.com' }, TEST_SECRET, {
      algorithm: 'HS256',
      expiresIn: '15m',
    });

    mockUserFindUnique
      .mockResolvedValueOnce({ id: 'user-123', email: 'john@example.com' })
      .mockResolvedValueOnce({
        id: 'user-123',
        name: 'John Doe',
        email: 'john@example.com',
        lastSeen: null,
        createdAt: new Date('2026-12-06T00:00:00.000Z'),
      });

    const app = createRouterTestApp();
    const res = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.data.id).toBe('user-123');
  });
});

describe('Server-side identity enforcement', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('getAuthenticatedUserId uses req.user and ignores spoofed body/query userId', () => {
    const req = {
      user: { userId: 'jwt-user-1', accountId: 'jwt-user-1', email: 'a@b.com', role: 'USER' },
      body: { userId: 'spoofed-user', senderId: 'spoofed-sender' },
      query: { userId: 'spoofed-query-user' },
    } as unknown as express.Request;

    expect(getAuthenticatedUserId(req)).toBe('jwt-user-1');
    expect(() =>
      getAuthenticatedUserId({ body: { userId: 'spoofed' } } as express.Request),
    ).toThrow('You are not authorized');
  });

  it('getSocketUserId uses socket.data.user and throws when unauthenticated', () => {
    const authedSocket = {
      data: { user: { userId: 'jwt-socket-user', email: 'a@b.com' } },
    } as Parameters<typeof getSocketUserId>[0];
    const unauthedSocket = { data: {} } as Parameters<typeof getSocketUserId>[0];

    expect(getSocketUserId(authedSocket)).toBe('jwt-socket-user');
    expect(() => getSocketUserId(unauthedSocket)).toThrow('Unauthorized');
  });

  it('GET /api/auth/me ignores spoofed userId query param and uses JWT userId', async () => {
    const token = jwt.sign({ userId: 'jwt-user-1', email: 'jwt@example.com' }, TEST_SECRET, {
      algorithm: 'HS256',
      expiresIn: '15m',
    });

    mockUserFindUnique
      .mockResolvedValueOnce({ id: 'jwt-user-1', email: 'jwt@example.com' })
      .mockResolvedValueOnce({
        id: 'jwt-user-1',
        name: 'JWT User',
        email: 'jwt@example.com',
        lastSeen: null,
        createdAt: new Date('2026-12-06T00:00:00.000Z'),
      });

    const app = createTestApp();
    const res = await request(app)
      .get('/api/auth/me?userId=victim-user-999')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.data.id).toBe('jwt-user-1');
    expect(mockUserFindUnique).toHaveBeenNthCalledWith(1, {
      where: { id: 'jwt-user-1' },
      select: { id: true, email: true },
    });
  });
});

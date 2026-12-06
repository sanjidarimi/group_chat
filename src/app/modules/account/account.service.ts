import { Request } from 'express';
import { configs } from '../../configs/index.js';
import { prisma } from '../../lib/prisma.js';
import { AppError } from '../../utils/app_error.js';
import { getAuthenticatedUserId } from '../../utils/identity.js';
import { jwtHelpers } from '../../utils/JWT.js';
import { comparePassword, hashPassword } from '../../utils/password.js';
import type { ChangePasswordInput, LoginInput, RegisterInput } from './account.validation.js';

// Precomputed bcrypt (cost 12) hash used for constant-time comparison when a user is not found.
const DUMMY_BCRYPT_HASH = '$2b$12$C6UzMDM.H6dfI/f/IKcEeO6B7v5zKz0Q9d5Q8u1V0l6vX6H7J8K9O';

const createAccountIntoDb = async (req: Request) => {
  const { name, email, password, role } = req.body as RegisterInput;

  const hashedPassword = await hashPassword(password);

  const user = await prisma.user.create({
    data: {
      name,
      email,
      role,
      password: hashedPassword,
    },
  });

  const { password: _, ...userWithoutPassword } = user;
  return userWithoutPassword;
};

const loginIntoDb = async (req: Request) => {
  const { email, password } = req.body as LoginInput;

  const user = await prisma.user.findUnique({
    where: { email },
  });

  const passwordMatches = await comparePassword(password, user ? user.password : DUMMY_BCRYPT_HASH);

  if (!user || !passwordMatches) {
    throw new AppError('Invalid email or password', 401);
  }

  const accessToken = jwtHelpers.generateToken(
    { userId: user.id, email: user.email },
    configs.jwt.access_token,
    configs.jwt.access_expires,
  );

  const { password: _, ...userWithoutPassword } = user;

  return {
    accessToken,
    user: userWithoutPassword,
  };
};

const getMeFromDb = async (req: Request) => {
  const userId = getAuthenticatedUserId(req);

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      name: true,
      email: true,
      lastSeen: true,
      createdAt: true,
    },
  });

  if (!user) {
    throw new AppError('You are not authorized', 401);
  }

  return user;
};

const changePasswordInDb = async (req: Request) => {
  const userId = getAuthenticatedUserId(req);

  const { currentPassword, newPassword } = req.body as ChangePasswordInput;

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, password: true },
  });

  if (!user) {
    throw new AppError('You are not authorized', 401);
  }

  const matches = await comparePassword(currentPassword, user.password);
  if (!matches) {
    throw new AppError('Current password is incorrect', 401);
  }

  const hashedPassword = await hashPassword(newPassword);
  await prisma.user.update({
    where: { id: userId },
    data: { password: hashedPassword },
  });

  return null;
};

export const AccountService = {
  createAccountIntoDb,
  loginIntoDb,
  getMeFromDb,
  changePasswordInDb,
};

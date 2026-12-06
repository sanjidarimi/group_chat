import bcrypt from 'bcrypt';
import { configs } from '../configs/index.js';

/** Hashes a plain-text password using the configured bcrypt salt rounds. */
export const hashPassword = (plain: string): Promise<string> =>
  bcrypt.hash(plain, configs.bcrypt_salt_rounds);

/** Compares a plain-text password against a stored bcrypt hash. */
export const comparePassword = (plain: string, hash: string): Promise<boolean> =>
  bcrypt.compare(plain, hash);

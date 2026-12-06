import 'dotenv/config';
import { z } from 'zod';

// JWT/session secrets must be long and random, e.g. `openssl rand -hex 32`
const secret = z.string().min(32, 'must be at least 32 characters');

const envSchema = z
  .object({
    NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
    PORT: z.coerce.number().int().positive().default(5000),
    DATABASE_URL: z.url(),

    // auth
    BCRYPT_SALT_ROUNDS: z.coerce.number().int().min(4).max(16).optional(),
    JWT_SECRET: secret.optional(),
    JWT_EXPIRES_IN: z.string().optional(),
    ACCESS_TOKEN: secret.optional(),
    // short-lived; clients get a new one from POST /api/auth/refresh-token
    ACCESS_EXPIRES: z.string().default('15m'),
    REFRESH_EXPIRES_DAYS: z.coerce.number().int().positive().default(30),
    VERIFIED_TOKEN: secret.optional(),
    RESET_SECRET: secret.optional(),
    RESET_EXPIRES: z.string().default('15m'),
    CLIENT_URL: z.url().optional(),
    FRONT_END_URL: z.url().optional(),
    CORS_ORIGINS: z.string().optional(),
    TRUST_PROXY: z.coerce.number().int().min(0).default(0),

    // email
    APP_USER_EMAIL: z.string().optional(),
    APP_PASSWORD: z.string().optional(),
    MAIL_FROM: z.string().optional(),

    // cloudinary
    CLOUD_NAME: z.string().optional(),
    CLOUD_API_KEY: z.string().optional(),
    CLOUD_API_SECRET: z.string().optional(),

    // swagger
    ENABLE_SWAGGER: z.enum(['true', 'false']).optional(),
    DEVELOPMENT_BASE_URL: z.string().default('http://localhost:5000'),
    PRODUCTION_BASE_URL: z.string().default(''),
  })
  .superRefine((data, ctx) => {
    if (!data.ACCESS_TOKEN && !data.JWT_SECRET) {
      ctx.addIssue({
        code: 'custom',
        path: ['JWT_SECRET'],
        message: 'Either JWT_SECRET or ACCESS_TOKEN is required',
      });
    }
  });

type Env = z.infer<typeof envSchema>;

// logger depends on configs, so failures here are reported with console
const fail = (message: string): never => {
  // eslint-disable-next-line no-console
  console.error(message);
  process.exit(1);
};

const parsed = envSchema.safeParse(process.env);
if (!parsed.success) {
  const issues = parsed.error.issues.map((i) => `  - ${i.path.join('.')}: ${i.message}`);
  fail(`Invalid environment variables:\n${issues.join('\n')}`);
}
const env = parsed.data as Env;
const accessTokenSecret = (env.ACCESS_TOKEN ?? env.JWT_SECRET) as string;
const frontEndUrl = env.FRONT_END_URL ?? env.CLIENT_URL ?? 'http://localhost:3000';

export const configs = {
  port: env.PORT,
  env: env.NODE_ENV,
  is_production: env.NODE_ENV === 'production',
  is_test: env.NODE_ENV === 'test',
  bcrypt_salt_rounds: env.BCRYPT_SALT_ROUNDS ?? (env.NODE_ENV === 'test' ? 4 : 12),
  db_url: env.DATABASE_URL,
  cors_origins: (env.CORS_ORIGINS ?? frontEndUrl).split(',').map((o) => o.trim()),
  trust_proxy: env.TRUST_PROXY,
  enable_swagger: env.ENABLE_SWAGGER
    ? env.ENABLE_SWAGGER === 'true'
    : env.NODE_ENV !== 'production',
  jwt: {
    access_token: accessTokenSecret,
    access_expires: env.JWT_EXPIRES_IN ?? env.ACCESS_EXPIRES,
    refresh_expires_days: env.REFRESH_EXPIRES_DAYS,
    reset_secret: env.RESET_SECRET ?? accessTokenSecret,
    reset_expires: env.RESET_EXPIRES,
    verified_token: env.VERIFIED_TOKEN ?? accessTokenSecret,
    front_end_url: frontEndUrl,
  },
  email: {
    app_email: env.APP_USER_EMAIL,
    app_password: env.APP_PASSWORD,
    from: env.MAIL_FROM ?? env.APP_USER_EMAIL,
  },
  cloudinary: {
    cloud_name: env.CLOUD_NAME,
    cloud_api_key: env.CLOUD_API_KEY,
    cloud_api_secret: env.CLOUD_API_SECRET,
  },
  swagger_config: {
    development_base_url: env.DEVELOPMENT_BASE_URL,
    production_base_url: env.PRODUCTION_BASE_URL,
  },
};

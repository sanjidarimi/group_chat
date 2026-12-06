# Tasks: PostgreSQL to MongoDB Migration

- [ ] T1 - Catalog all PostgreSQL-specific code and dependency usages
  - Completion: A written list exists (in this task's notes) of every file/line referencing PostgreSQL, pg, pg-boss, @prisma/adapter-pg, raw SQL, or PostgreSQL enum/types, verified by grep across `src/`, `prisma/`, and `package.json`.

- [ ] T2 - Switch Prisma datasource to MongoDB and align Prisma to v6.x
  - Completion: `prisma/schema/schema.prisma` has `provider = "mongodb"`; `package.json` lists `prisma` and `@prisma/client` at 6.x; `prisma validate` passes.

- [ ] T3 - Convert all Prisma models to MongoDB-compatible definitions
  - Completion: Account, Profile, RefreshToken, RateLimit (and any referenced models such as SocialAccount/SocialLoginCode) use MongoDB-compatible ids/relations; `prisma validate` passes; `prisma db push` applies cleanly to a MongoDB replica set.

- [ ] T4 - Replace Prisma client initialization to drop the pg adapter
  - Completion: `src/app/lib/prisma.ts` no longer imports `@prisma/adapter-pg` or `PrismaPg`; it instantiates `PrismaClient` directly and `prisma.$connect()` succeeds against MongoDB.

- [ ] T5 - Update environment variables and configs for MongoDB
  - Completion: `.env.example` documents `DATABASE_URL` as a MongoDB connection string; `src/app/configs/index.ts` validates `DATABASE_URL` as a MongoDB URL; `db_url` is used for the MongoDB connection.

- [ ] T6 - Add BullMQ + Redis dependencies and remove PostgreSQL dependencies
  - Completion: `package.json` adds `bullmq` and `ioredis`; removes `pg`, `pg-boss`, and `@prisma/adapter-pg`; `npm install` completes without errors.

- [ ] T7 - Create centralized BullMQ/Redis queue configuration
  - Completion: A new queue config module exports a Redis connection and BullMQ `Queue`/`Worker` helpers; Redis is configured through environment variables (e.g., `REDIS_URL`).

- [ ] T8 - Migrate the email queue to BullMQ (producer + worker)
  - Completion: `src/app/queues/email.queue.ts` uses BullMQ; `enqueueEmail(job)` enqueues a BullMQ job; the worker processes `verify-account` and `reset-password` jobs, sends mail via `sendMail`, and preserves retry/failure behavior and short TTLs.

- [ ] T9 - Migrate the maintenance queue to a BullMQ scheduled job
  - Completion: The expired rate-limit/refresh-token/social-login-code cleanup runs on a recurring BullMQ schedule (every 15 minutes) and uses Prisma/MongoDB for deletions.

- [ ] T10 - Update queue start/stop entry points for BullMQ + Redis
  - Completion: `src/app/queues/index.ts` `startQueues()`/`stopQueues()` initialize BullMQ queues/workers and Redis, shut down gracefully, and no longer reference pg-boss or `PgBoss`.

- [ ] T11 - Replace the PostgreSQL rate-limit store with a MongoDB/Redis store
  - Completion: `src/app/middlewares/rate_limiter.ts` no longer contains raw PostgreSQL SQL or the `PostgresStore` class; rate limiting functions identically (shared across instances, correct windows) using the new store.

- [ ] T12 - Update application startup/shutdown sequence
  - Completion: `src/server.ts` loads env, connects Prisma to MongoDB, initializes Redis and BullMQ queues/workers, starts the HTTP server, and gracefully closes MongoDB/Redis/queue connections on shutdown; connection failures produce meaningful errors.

- [ ] T13 - Validate, typecheck, build, and test the migrated application
  - Completion: `prisma generate` succeeds; `tsc --noEmit` passes; `npm run build` passes; `npm test` passes; all existing API endpoints return the same response shapes as before migration.

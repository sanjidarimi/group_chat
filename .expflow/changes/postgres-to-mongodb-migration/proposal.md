---
id: postgres-to-mongodb-migration
status: proposed
created: 2026-12-05
---

## Feature name

Migrate the entire backend from PostgreSQL to MongoDB while continuing to use Prisma ORM, replacing pg-boss with BullMQ + Redis and PostgreSQL rate limiting with Redis-backed rate limiting.

## Problem and objective

The project (`socket`) is a Node.js + Express + TypeScript backend currently backed by PostgreSQL through Prisma ORM v7.x with the `@prisma/adapter-pg` adapter. Background jobs run via `pg-boss` (PostgreSQL), and the shared rate-limit store uses PostgreSQL raw SQL (`PostgresStore` in `src/app/middlewares/rate_limiter.ts`).

The objective is to make MongoDB the sole primary database, remove PostgreSQL and pg-boss entirely, and migrate background jobs to a MongoDB-compatible queue solution (BullMQ + Redis) while preserving all existing API endpoints, business logic, authentication/authorization behavior, and features.

## Scope

### In scope

- Switch Prisma datasource provider from `postgresql` to `mongodb` and align Prisma to v6.x.
- Convert all Prisma models (Account, Profile, RefreshToken, RateLimit, and any referenced but missing models such as SocialAccount/SocialLoginCode) to MongoDB-compatible definitions (ObjectId ids, MongoDB-compatible relations).
- Replace the Prisma client initialization (`src/app/lib/prisma.ts`) to drop the `@prisma/adapter-pg` adapter.
- Update environment variables and `configs` so `DATABASE_URL` is a MongoDB Atlas connection string (e.g. `mongodb+srv://...`).
- Replace `pg-boss` background queues with BullMQ backed by Redis (centralized queue config, separate producers/workers, preserved job names/payloads, retry/failure handling, graceful shutdown).
- Migrate the email queue, maintenance queue (expired rate-limit/refresh-token cleanup), and queue start/stop entry points.
- Replace the PostgreSQL-backed `PostgresStore` rate-limit implementation with a **Redis-backed** rate-limit store (BullMQ/Redis, shared across instances).
- Update `src/server.ts` startup/shutdown sequence (Prisma MongoDB connect, Redis init, BullMQ queue/worker init, HTTP server, graceful shutdown).
- Remove PostgreSQL-only dependencies (`pg`, `pg-boss`, `@prisma/adapter-pg`) once nothing references them.
- Run Prisma validation, typecheck, build, and tests; verify all existing API endpoints still work.

### Out of scope

- Rewriting application business logic or changing API endpoints/contracts.
- Changing authentication or authorization behavior.
- Adding frontend code or modifying frontend contracts beyond what the DB change forces.
- Introducing `any` types or unnecessary abstractions.
- Migrating existing production data (data migration is a separate operational concern).

## Affected modules

- `prisma/schema/` (datasource + all models) — database layer
- `src/app/lib/prisma.ts` — Prisma client initialization
- `src/app/configs/index.ts` — environment config (`db_url`)
- `src/app/queues/` (`index.ts`, `boss.ts`, `email.queue.ts`, `maintenance.queue.ts`) — background jobs
- `src/app/middlewares/rate_limiter.ts` — rate-limit store (`PostgresStore`)
- `src/server.ts` — application startup/shutdown
- `package.json` — dependencies
- `.env.example` — environment variables
- Modules `account` and `profile` — only insofar as their Prisma model usage changes (no business-logic changes)

## API changes

None. All existing REST endpoints (`/api/auth/*`, `/api/profile`) and their request/response shapes are preserved. No new HTTP routes are added.

## Database changes

- Prisma datasource provider: `postgresql` → `mongodb` (MongoDB Atlas).
- Prisma ORM version: 7.x → 6.x (MongoDB support).
- Primary keys: MongoDB-compatible (`String @id @default(auto()) @map("_id") @db.ObjectId` where appropriate).
- Relations redefined for MongoDB-compatible Prisma.
- Relations using `@relation` with `onDelete: Cascade` retained where MongoDB/Prisma supports them.
- `prisma migrate dev` workflow replaced by `prisma db push`.
- Rate-limit `RateLimit` table migrated to a Redis-backed rate-limit store.

## Security considerations

- JWT secrets, refresh tokens, OTP hashes, and credentials must never be logged or exposed (existing behavior preserved).
- Database connection string (`DATABASE_URL`) must be provided via environment variables, never committed.
- Rate limiting must remain enforced after the store change (no regression in auth/email abuse protection).
- Queue jobs carrying OTPs/reset links must keep short TTLs and not be logged.

## Acceptance criteria

- [ ] `prisma/schema/schema.prisma` uses `provider = "mongodb"`.
- [ ] `prisma validate` passes against the MongoDB schema.
- [ ] Prisma client generated without the `@prisma/adapter-pg` adapter; `prisma.$connect()` succeeds against MongoDB.
- [ ] All existing Prisma CRUD operations in `account` and `profile` services work against MongoDB.
- [ ] `pg`, `pg-boss`, and `@prisma/adapter-pg` are removed from `package.json` and unused in source.
- [ ] BullMQ + Redis replace pg-boss; email jobs and the maintenance job run successfully.
- [ ] Rate limiting works via a Redis-backed store (no raw PostgreSQL SQL in `rate_limiter.ts`).
- [ ] `src/server.ts` starts and shuts down gracefully with MongoDB + Redis.
- [ ] `tsc --noEmit` passes (no type errors).
- [ ] `npm run build` passes.
- [ ] `npm test` passes.
- [ ] All existing API endpoints return the same response shapes as before migration.

## Risks and assumptions

- **MongoDB replica set requirement:** Prisma transactions on MongoDB require a replica set. The maintenance cleanup and any multi-model writes must be reviewed for transaction usage; if transactions are used, a replica set is required locally and in CI.
- **Missing Prisma models:** `maintenance.queue.ts` references `prisma.socialLoginCode` and `account.service.ts` references `socialAccounts`, but neither model exists in the current `prisma/schema/*.prisma` files. This discrepancy must be resolved during implementation (either restore the models or remove the references).
- **pg-boss → BullMQ behavior:** BullMQ retry/backoff and scheduling semantics differ from pg-boss; job payload structures and TTLs must be preserved intentionally, not assumed equivalent.
- **Rate-limit store:** The `PostgresStore` uses PostgreSQL-specific raw SQL (`ON CONFLICT`, interval arithmetic). A replacement store must preserve atomic increment/window behavior and shared-state across instances.
- **Prisma 6.x:** Downgrading Prisma from 7.x to 6.x may affect the generated client API; all Prisma call sites must be type-checked after the downgrade.
- **No Redis currently:** The project does not use Redis; adding it for BullMQ is an explicit requirement of this migration and deviates from the current `queue.md` context note ("Do not add Redis unless the project explicitly migrates to it"), which this migration satisfies.

## Finish

Report:

- Change ID: `postgres-to-mongodb-migration`
- Files created: `.expflow/changes/postgres-to-mongodb-migration/proposal.md`, `.expflow/changes/postgres-to-mongodb-migration/tasks.md`
- Short implementation summary: Migrate PostgreSQL → MongoDB (Prisma), replace pg-boss with BullMQ + Redis, migrate rate-limit store, remove PostgreSQL dependencies; preserve all APIs and business logic.
- Explicit approval is required before `/apply`.

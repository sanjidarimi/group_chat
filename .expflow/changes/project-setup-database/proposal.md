---
id: project-setup-database
status: implemented
created: 2026-12-05
updated: 2026-12-05
---

## Feature name

Project Setup & Database Schema (Milestone 1 issues 01-05)

## Problem and objective

Implement the issues in `docs/milestones/01-project-setup-database/issues` to establish the MongoDB + Prisma 6.x database foundation, environment configuration, Socket.io real-time server, and Prisma client generation for the real-time group chat backend.

## Scope

### In scope

- T1: Confirm `prisma/schema/schema.prisma` uses `provider = "mongodb"` and Prisma 6.x; fix `src/app/lib/prisma.ts` to drop the incompatible `@prisma/adapter-pg` adapter (issue 01 gap — adapter-pg is PostgreSQL-only).
- T2: Add User, Group, GroupMember, Message models with relations, uniques, compound unique, and enums (issue 02).
- T3: Create `.env.example` documenting PORT, NODE_ENV, DATABASE_URL, JWT_SECRET, JWT_EXPIRES_IN, CLIENT_URL (issue 03).
- T4: Install `socket.io` and initialize a Socket.io server bound to the Express HTTP server, importable without circular dependencies (issue 04).
- T5: Run `prisma generate` and `prisma db push` against MongoDB replica set; smoke test User insert/query (issue 05).
- T6: `prisma validate`, `tsc --noEmit`, `npm run build` pass.

### Out of scope

- Account/Profile auth business logic (existing account module).
- BullMQ/Redis queue migration, rate-limit store, pg-boss removal (covered by separate change `postgres-to-mongodb-migration`).
- Socket.io event handlers/handshake authentication (Milestone 2).
- REST routes/controllers for groups and messages (Milestone 2).
- Production data migration.

## Affected modules

- `prisma/schema/schema.prisma` — datasource + all models
- `src/app/lib/prisma.ts` — Prisma client initialization
- `src/server.ts` — attach Socket.io to HTTP server
- `src/app.ts` — expose socket.io instance
- `package.json` — add socket.io dependency
- `.env.example` — new file

## API changes

None. No REST routes added.

## Database changes

- Datasource provider: `mongodb` (already set); Prisma 6.x (already set).
- New models: User, Group, GroupMember, Message with MongoDB-compatible ObjectId ids.
- Relations: `Group.createdBy` → User; `GroupMember.groupId` → Group, `userId` → User; `Message.groupId` → Group, `senderId` → User.
- Unique: `User.email`, `Group.inviteCode`. Compound unique: `GroupMember(groupId, userId)`. Enums: `GroupMember.role` ADMIN/MEMBER, `Message.type` TEXT/SYSTEM.

## Security considerations

- `JWT_SECRET` must be 32+ chars (existing zod `secret` rule).
- `DATABASE_URL` via env, never committed.
- Passwords hashed with bcrypt (application layer, Milestone 2).

## Acceptance criteria

- `prisma/schema/schema.prisma` uses `provider = "mongodb"`.
- `prisma` and `@prisma/client` at 6.x.
- `src/app/lib/prisma.ts` no longer imports `@prisma/adapter-pg` or `PrismaPg`; instantiates `PrismaClient` directly.
- User, Group, GroupMember, Message models exist with exact fields; `email` and `inviteCode` unique; compound unique on `GroupMember(groupId, userId)`; `role`/`type` enums; relations defined.
- `prisma validate` passes.
- `.env.example` exists at project root documenting all six variables with descriptions and examples matching `project.docs.md`.
- `socket.io` installed; server instantiated and bound to the Express HTTP server; importable without circular dependencies; server starts on `configs.port` without crash.
- `npx prisma generate` runs without errors and produces `node_modules/@prisma/client`.
- `npx prisma db push` creates collections for User, Group, GroupMember, Message.
- Smoke test inserts and queries a `User` through Prisma Client.
- `tsc --noEmit` passes; `npm run build` passes.

## Risks and assumptions

- Prisma MongoDB transactions require a replica set; `db push`/smoke test needs a MongoDB replica set reachable via `DATABASE_URL`.
- `docker-compose.yml` only defines postgres, not MongoDB; local MongoDB must be provided separately.
- `src/app/modules/` is empty but `src/swaggerOptions.ts` imports account/profile swagger modules — pre-existing breakage blocking `tsc`/`build`; resolving it is required for build acceptance but outside these issues' scope (flag for user).
- `socket.io` is not currently a dependency; must be added.

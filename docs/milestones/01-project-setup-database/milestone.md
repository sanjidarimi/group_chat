# Milestone 1: Project Setup & Database Schema

**Status:** Pending  
**Order:** 1

## Description

Establish the project foundation per the `project.docs.md` tech stack: Node.js, Express.js, TypeScript, Socket.io, MongoDB, and Prisma ORM (v6.x). Define the database models (User, Group, GroupMember, Message), align environment configuration, and initialize the Socket.io server alongside Express.

## Issues

| #   | Issue                                                                                              | Status    |
| --- | -------------------------------------------------------------------------------------------------- | --------- |
| 1.1 | [Align Prisma schema to MongoDB + Prisma 6.x](./issues/01-prisma-schema-mongodb.md)                | Completed |
| 1.2 | [Define Prisma data models (User, Group, GroupMember, Message)](./issues/02-prisma-data-models.md) | Pending   |
| 1.3 | [Set up environment variables (.env.example)](./issues/03-environment-variables.md)                | Pending   |
| 1.4 | [Initialize Socket.io server integrated with Express](./issues/04-socket-io-server.md)             | Pending   |
| 1.5 | [Generate Prisma client and push schema to MongoDB](./issues/05-prisma-generate-push.md)           | Pending   |

## Acceptance Criteria (Milestone Complete)

- Prisma schema uses `mongodb` provider and Prisma `6.x`.
- `User`, `Group`, `GroupMember`, `Message` models are defined with the fields in `project.docs.md`.
- `.env.example` documents `PORT`, `NODE_ENV`, `DATABASE_URL`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `CLIENT_URL`.
- Socket.io server is initialized and attached to the Express HTTP server.
- `npx prisma generate` and `npx prisma db push` succeed against MongoDB.

## Audit

**Status:** In progress.

Issue 1.1 completed: `prisma/schema/schema.prisma` now uses `provider = "mongodb"` with `url = env("DATABASE_URL")`, Prisma is downgraded to v6.x, and all existing models (Account, Profile, RefreshToken, RateLimit) are converted to MongoDB-compatible definitions (ObjectId primary keys, `@db.ObjectId` references, MongoDB-compatible relations). `prisma validate` passes and `prisma generate` produces a MongoDB-targeted Prisma Client.

The existing codebase previously used **PostgreSQL** with **Prisma 7.x** and the `@prisma/adapter-pg` adapter. The `@prisma/adapter-pg` package has been removed from dependencies. No Socket.io server exists yet. The `User`, `Group`, `GroupMember`, `Message` chat models from `project.docs.md` are not yet defined (issue 1.2 pending).

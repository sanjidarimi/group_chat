# Project Audit Report — Real-Time Group Chat Backend

**Audit Date:** 2026-12-06  
**Scope:** Full read-only architectural, database, REST API, Socket.IO, security, code quality, and build/test verification audit against [project.docs.md](file:///home/sharafat/Projects/Assignments/socket/docs/project.docs.md) and `docs/milestones/`.

---

## 1. Project Overview & Architecture

- **Runtime & Stack:** Node.js (`>=22.12.0`), Express 5, TypeScript (`"type": "module"`), Socket.IO 4.8, Prisma 6.x (`mongodb` provider), Zod 4, `bcrypt`, `jsonwebtoken`, `swagger-jsdoc` / `swagger-ui-express`.
- **Architecture:** Modular Express architecture under `src/app/modules/<module>/` (`controller`, `service`, `route`, `validation`, `swagger`, `socket`) with shared `src/app/middlewares/`, `src/app/lib/`, and `src/app/utils/`.
- **Implemented Modules:**
  - `account` (`src/app/modules/account/`) — Registration, login, profile (`/me`), password change, Socket.IO handshake JWT middleware.
  - `group` (`src/app/modules/group/`) — Group CRUD, invite-code join, leave, admin transfer, member removal, `group:join`/`group:leave` Socket.IO handlers.
  - `message` (`src/app/modules/message/`) — Cursor-based message history (`GET /api/groups/:groupId/messages`), `message:send`/`message:new` Socket.IO handlers, `SYSTEM` message helper.
  - `presence` (`src/app/modules/presence/`) — `typing:start`/`typing:stop`/`typing:update`, multi-connection tracking, `User.lastSeen` updates, `presence:update` broadcasts.

---

## 2. Build, Type-Check, Lint & Test Results

| Check                  | Command                          | Outcome                     | Notes                                                                                                                                                                                                                                      |
| :--------------------- | :------------------------------- | :-------------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| TypeScript             | `npm run check` (`tsc --noEmit`) | **PASS**                    | 0 errors                                                                                                                                                                                                                                   |
| Production Build       | `npm run build` (`tsc`)          | **PASS**                    | Emits to `dist/`                                                                                                                                                                                                                           |
| ESLint / Prettier      | `npm run lint` (`eslint .`)      | **FAIL**                    | 30 errors (2 unused vars in `src/app/configs/index.ts`, 28 Prettier formatting errors)                                                                                                                                                     |
| Unit/Integration Tests | `npm test` (`vitest run`)        | **PASS (Partial Coverage)** | 2 files, 26 tests passed (`src/app/modules/account/account.test.ts` 20/20 with mocked `prisma`/`configs`; stale `dist/app/modules/account/account.test.js` 6/6). Zero tests for `group`, `message`, `presence`, or live MongoDB/Socket.IO. |

---

## 3. Requirements Comparison Matrix

### Milestone 1 — Project Setup & Database

- `prisma/schema/schema.prisma` (`User`, `Group`, `GroupMember`, `Message`): **COMPLETED** (code-level inspection; `User.email` & `Group.inviteCode` `@unique`, `GroupMember` `@@unique([groupId, userId])`, `GroupRole` & `MessageType` enums).
- Environment Configuration (`.env.example` vs `src/app/configs/index.ts`): **BROKEN** — `.env.example` uses `JWT_SECRET`, `JWT_EXPIRES_IN`, `CLIENT_URL`, whereas `src/app/configs/index.ts` requires `ACCESS_TOKEN`, `VERIFIED_TOKEN`, `RESET_SECRET`, `FRONT_END_URL` and exits with code 1 if missing.
- `npm start` production script (`package.json`): **NOT IMPLEMENTED** — `docs/project.docs.md` documents `npm start`, but `package.json` has no `start` script.
- Socket.IO server (`src/app/lib/socket.ts`, `src/server.ts`): **COMPLETED**.

### Milestone 2 — Authentication & Security

- `POST /api/auth/register` (`account.route.ts`, `account.service.ts`): **NEEDS VERIFICATION** (implemented; no live-DB test; unit test exists in `dist/` only, not `src/account.test.ts`).
- `POST /api/auth/login` (`account.route.ts`, `account.service.ts`): **COMPLETED** (unit-tested with mocked Prisma).
- `GET /api/auth/me` (`account.route.ts`, `account.service.ts`): **COMPLETED** (unit-tested with mocked Prisma).
- `bcrypt` password hashing (`src/app/utils/password.ts`, `PATCH /api/auth/change-password`): **COMPLETED** (unit-tested).
- Socket.IO handshake JWT auth (`src/app/modules/account/account.socket.ts`): **COMPLETED** (unit-tested).
- REST `Authorization: Bearer` middleware (`src/routes.ts`, `src/app/middlewares/auth.ts`): **COMPLETED** (unit-tested; excludes `POST /auth/register` & `POST /auth/login`).
- Server-side identity (`src/app/utils/identity.ts`, `getSocketUserId`): **COMPLETED** (unit-tested).

### Milestone 3 — Group & Role Management

- `POST /api/groups` (`group.route.ts`, `group.service.ts`): **NEEDS VERIFICATION** (implemented with `prisma.$transaction`; no tests).
- `GET /api/groups` (`group.route.ts`, `group.service.ts`): **NEEDS VERIFICATION** (implemented; no tests).
- `GET /api/groups/:groupId` (`group.route.ts`, `group.service.ts`): **NEEDS VERIFICATION** (implemented; no tests).
- `POST /api/groups/join` (`group.route.ts`, `group.service.ts`): **NEEDS VERIFICATION** (implemented with `prisma.$transaction`; no tests).
- `PATCH /api/groups/:groupId` (`group.route.ts`, `group.service.ts`): **NEEDS VERIFICATION** (implemented with `requireGroupMember('ADMIN')`; no tests).
- `DELETE /api/groups/:groupId` (`group.route.ts`, `group.service.ts`): **NEEDS VERIFICATION** (implemented with `prisma.$transaction` deleting `Message`, `GroupMember`, `Group`; no tests).
- `POST /api/groups/:groupId/leave` (`group.route.ts`, `group.service.ts`): **NEEDS VERIFICATION** (implemented with sole-admin guard; no tests).
- `PATCH /api/groups/:groupId/admin` (`group.route.ts`, `group.service.ts`): **NEEDS VERIFICATION** (implemented with `prisma.$transaction` role swap; no tests).
- `DELETE /api/groups/:groupId/members/:userId` (`group.route.ts`, `group.service.ts`): **PARTIALLY COMPLETED** — removes `GroupMember`, creates `SYSTEM` message, emits `member:removed` & `message:new`, **but does NOT force the removed user's sockets to leave the `groupId` room** (`io.in(targetUserId).socketsLeave(groupId)` is missing).
- Membership middleware (`src/app/middlewares/group_role.ts`): **NEEDS VERIFICATION** (implemented for REST & Socket.IO; no tests).

### Milestone 4 — Real-Time Messaging & Rooms

- `group:join` (`src/app/modules/group/group.socket.ts`): **NEEDS VERIFICATION** (implemented; no tests).
- `group:leave` (`src/app/modules/group/group.socket.ts`): **NEEDS VERIFICATION** (implemented; no tests).
- `message:send` (`src/app/modules/message/message.socket.ts`): **NEEDS VERIFICATION** (implemented; no tests).
- `message:new` (`emitMessageNew` in `message.socket.ts`): **NEEDS VERIFICATION** (implemented; no tests).
- Persist before broadcast (`message.socket.ts`): **NEEDS VERIFICATION** (implemented; no tests).
- Input validation (`src/app/modules/message/message.validation.ts`): **NEEDS VERIFICATION** (implemented; no tests).

### Milestone 5 — Message History & System Messages

- `GET /api/groups/:groupId/messages` (`message.controller.ts`, `message.service.ts`, `group.route.ts`): **NEEDS VERIFICATION** (implemented; no tests).
- System message on join / leave / remove (`group.service.ts`, `MessageService.createSystemMessageInTx`): **NEEDS VERIFICATION** (implemented; no tests).

### Milestone 6 — Typing Indicators & Online Presence

- `typing:start`, `typing:stop`, `typing:update` (`src/app/modules/presence/presence.socket.ts`): **NEEDS VERIFICATION** (implemented; no tests).
- Multi-connection tracking (`src/app/modules/presence/presence.service.ts`): **NEEDS VERIFICATION** (implemented; no tests).
- `lastSeen` update & final disconnect (`presence.service.ts`, `presence.socket.ts`): **NEEDS VERIFICATION** (implemented; no tests).
- `presence:update` broadcast (`presence.socket.ts`): **NEEDS VERIFICATION** (implemented; no tests).

---

## 4. Security, Database & Scalability Concerns

1. **Removed Member Still Receives Room Events (`group.service.ts`):** `removeMemberFromDb` emits `member:removed` to `targetUserId` but does not call `io.in(targetUserId).socketsLeave(groupId)`. A removed user's active socket remains in the `groupId` room and continues receiving `message:new` and `typing:update`.
2. **Environment Variable Mismatch (`.env.example` vs `src/app/configs/index.ts`):** Server fails to start if configured solely from `.env.example`.
3. **Malformed MongoDB ObjectId Handling (`global_error_handler.ts`):** Passing a non-24-hex `:groupId` or `:userId` to Prisma triggers `P2023`, which is not mapped in `globalErrorHandler` and returns `500` instead of `400`.
4. **No Auth Rate Limiting:** `/api/auth/register` and `/api/auth/login` have no rate-limiter middleware applied.
5. **In-Memory Presence Store:** `PresenceService` uses an in-memory `Map<string, Set<string>>`, which works for single-instance deployments but does not share state across multiple server instances.
6. **Unused Starter Boilerplate:** `prisma/schema/schema.prisma` contains unused `Account`, `RefreshToken`, `RateLimit`, `Profile` models alongside `User`; `src/app/utils/` contains unused `otp.ts`, `session.ts`, `mail_sender.ts`, `cloudinary.ts`, `uploader.ts`.

---

## 5. Overall Project Health Assessment

**Status: Functional Core, Needs Hardening & Test Verification**  
All core REST endpoints, Swagger specs (`/docs`), Prisma models, and Socket.IO event handlers are implemented and pass `tsc --noEmit` and `tsc` build. However, resolving the `.env.example`/config mismatch, adding forced `socketsLeave` on member removal, fixing lint/Prettier errors, and adding automated tests for `group`, `message`, and `presence` are required before production readiness.

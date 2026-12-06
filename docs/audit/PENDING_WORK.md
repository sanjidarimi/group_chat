# Pending Work — Prioritized Action List

Organized by category and priority (`CRITICAL`, `HIGH`, `MEDIUM`, `LOW`).

---

## Authentication

### P-AUTH-01: Align `.env.example` and `src/app/configs/index.ts` Environment Variables

- **Priority:** CRITICAL
- **Current Status:** BROKEN
- **Problem Description:** `.env.example` and `docs/project.docs.md` specify `JWT_SECRET`, `JWT_EXPIRES_IN`, and `CLIENT_URL`, whereas `src/app/configs/index.ts` requires `ACCESS_TOKEN`, `VERIFIED_TOKEN`, `RESET_SECRET`, and `FRONT_END_URL`, causing `process.exit(1)` on startup.
- **Expected Implementation:** Support `JWT_SECRET`/`JWT_EXPIRES_IN`/`CLIENT_URL` in `src/app/configs/index.ts` (with fallback to `ACCESS_TOKEN`/`ACCESS_EXPIRES`/`FRONT_END_URL`, and make unused template secrets optional) or update `.env.example` to match.
- **Relevant Files:** `src/app/configs/index.ts`, `.env.example`, `docs/project.docs.md`
- **Dependencies:** None
- **Acceptance Criteria:** Server boots cleanly using `.env` copied from `.env.example`.
- **Required Tests:** Config parsing test in `src/app/configs/index.test.ts`.

---

## Socket.io & Real-Time Features

### P-SOCK-01: Force Removed Member's Sockets to Leave Group Room

- **Priority:** CRITICAL
- **Current Status:** PARTIALLY COMPLETED
- **Problem Description:** `removeMemberFromDb` in `src/app/modules/group/group.service.ts` emits `member:removed` to `targetUserId` and `groupId`, but never calls `io.in(targetUserId).socketsLeave(groupId)`. The removed user's connected sockets stay in the `groupId` room and keep receiving `message:new` and `typing:update`.
- **Expected Implementation:** After `prisma.$transaction` commits in `removeMemberFromDb`, call `io.in(targetUserId).socketsLeave(groupId)` alongside emitting `member:removed`.
- **Relevant Files:** `src/app/modules/group/group.service.ts`, `src/app/lib/socket.ts`
- **Dependencies:** None
- **Acceptance Criteria:** Removed user's sockets immediately stop receiving `message:new` and `typing:update` for `groupId`.
- **Required Tests:** Integration test verifying `socketsLeave` is called on member removal.

---

## Performance & Optimization / DevOps

### P-DEV-01: Add `start` Script to `package.json`

- **Priority:** HIGH
- **Current Status:** NOT IMPLEMENTED
- **Problem Description:** `docs/project.docs.md` documents `npm run build && npm start`, but `package.json` has no `start` script.
- **Expected Implementation:** Add `"start": "node dist/server.js"` to `package.json` `scripts`.
- **Relevant Files:** `package.json`, `docs/project.docs.md`
- **Dependencies:** `npm run build`
- **Acceptance Criteria:** `npm start` launches the compiled server from `dist/server.js`.
- **Required Tests:** Manual/smoke execution of `npm run build && npm start`.

---

## Testing

### P-TEST-01: Add Unit & Integration Tests for `group`, `message`, `presence`, and `group_role`

- **Priority:** HIGH
- **Current Status:** NOT IMPLEMENTED
- **Problem Description:** Only `src/app/modules/account/account.test.ts` exists. `group`, `message`, `presence`, and `src/app/middlewares/group_role.ts` have 0% automated test coverage. Additionally, `vitest run` picks up stale compiled `dist/app/modules/account/account.test.js`.
- **Expected Implementation:** Exclude `dist/` in `vitest.config.ts` (or `tsconfig.json` build exclude for `*.test.ts`), and add `group.test.ts`, `message.test.ts`, and `presence.test.ts` covering all REST endpoints, `requireGroupMember`, and Socket.IO handlers.
- **Relevant Files:** `src/app/modules/group/`, `src/app/modules/message/`, `src/app/modules/presence/`, `src/app/middlewares/group_role.ts`, `tsconfig.json`
- **Dependencies:** None
- **Acceptance Criteria:** `npm test` runs only `src/**/*.test.ts` and covers all Milestone 3–6 acceptance criteria.
- **Required Tests:** `group.test.ts`, `message.test.ts`, `presence.test.ts`.

---

## Validation & Error Handling

### P-VAL-01: Handle Prisma `P2023` (Invalid MongoDB ObjectId) in `global_error_handler.ts`

- **Priority:** MEDIUM
- **Current Status:** NOT IMPLEMENTED
- **Problem Description:** Passing an invalid 24-hex ObjectId string as `:groupId` or `:userId` causes Prisma to throw `P2023`, which `globalErrorHandler` currently treats as `500 Internal Server Error`.
- **Expected Implementation:** Map `Prisma.PrismaClientKnownRequestError` with `err.code === 'P2023'` to `400` (`Invalid ID format`) in `src/app/middlewares/global_error_handler.ts`.
- **Relevant Files:** `src/app/middlewares/global_error_handler.ts`
- **Dependencies:** None
- **Acceptance Criteria:** Invalid ObjectId path params return `400` instead of `500`.
- **Required Tests:** Unit test for `globalErrorHandler` handling `P2023`.

---

## Security

### P-SEC-01: Add Rate Limiting on Auth Endpoints (`/api/auth/register`, `/api/auth/login`)

- **Priority:** MEDIUM
- **Current Status:** NOT IMPLEMENTED
- **Problem Description:** `express-rate-limit` is installed in `package.json` and `src/app.ts` comments reference per-route limits on auth routes, but no rate limiter middleware is implemented or applied.
- **Expected Implementation:** Create a rate-limiter middleware using `express-rate-limit` and apply it to `POST /api/auth/register` and `POST /api/auth/login`.
- **Relevant Files:** `src/app/modules/account/account.route.ts`, `src/app/middlewares/`
- **Dependencies:** None
- **Acceptance Criteria:** Repeated brute-force requests to `/register` and `/login` receive `429 Too Many Requests`.
- **Required Tests:** Supertest rate-limit test.

---

## Code Quality & Documentation

### P-DOC-01: Fix ESLint / Prettier Errors

- **Priority:** LOW
- **Current Status:** BROKEN (`npm run lint` exits 1 with 30 errors)
- **Problem Description:** `npm run lint` reports unused variables `bool` and `provider` in `src/app/configs/index.ts` and 28 Prettier formatting errors across `src/`.
- **Expected Implementation:** Remove unused `bool`/`provider` helpers (or prefix with `_`) and run `npm run format` + `npm run lint:fix`.
- **Relevant Files:** `src/app/configs/index.ts`, `src/`
- **Dependencies:** None
- **Acceptance Criteria:** `npm run lint` exits with code 0.
- **Required Tests:** `npm run lint`.

### P-DOC-02: Sync ExpFlow Context & Milestone Issue Statuses

- **Priority:** LOW
- **Current Status:** PARTIALLY COMPLETED
- **Problem Description:** `.expflow/context/modules.md` only lists `account` and `profile` (missing `group`, `message`, `presence`), and 37/38 files in `docs/milestones/*/issues/*.md` still show `**Status:** Pending`.
- **Expected Implementation:** Run `/sync` to update `.expflow/context/modules.md` and update completed issue statuses in `docs/milestones/`.
- **Relevant Files:** `.expflow/context/modules.md`, `docs/milestones/*/issues/*.md`
- **Dependencies:** None
- **Acceptance Criteria:** `.expflow/context/modules.md` accurately lists all implemented modules and routes.
- **Required Tests:** None.

---
id: audit-pending-work-fixes
status: implemented
updated: 2026-12-06
created: 2026-12-06
---

## Feature name

Implement Audit Pending Work (`PENDING_WORK.md`, Excluding Rate Limiting)

## Problem and objective

Resolve all actionable items identified in `docs/audit/PENDING_WORK.md` except `P-SEC-01` (rate limiting excluded per `prompt.md`):

- `P-AUTH-01`: Align `src/app/configs/index.ts` with `.env.example` (`JWT_SECRET`, `JWT_EXPIRES_IN`, `CLIENT_URL`).
- `P-SOCK-01`: Force removed member sockets to leave the group room in `removeMemberFromDb` (`io.in(targetUserId).socketsLeave(groupId)`).
- `P-DEV-01`: Add `"start": "node dist/server.js"` to `package.json`.
- `P-VAL-01`: Map Prisma `P2023` (invalid ObjectId) to `400` in `src/app/middlewares/global_error_handler.ts`.
- `P-TEST-01`: Exclude `dist/` from Vitest and add tests for `group`, `message`, `presence`, `group_role`, and `P2023`.
- `P-DOC-01` & `P-DOC-02`: Fix all ESLint/Prettier errors so `npm run lint` passes, and sync `.expflow/context/modules.md`.

## Scope

**In scope:**

- `src/app/configs/index.ts`: Support `JWT_SECRET` / `JWT_EXPIRES_IN` / `CLIENT_URL` (falling back to `ACCESS_TOKEN` / `ACCESS_EXPIRES` / `FRONT_END_URL`), make unused template secrets (`VERIFIED_TOKEN`, `RESET_SECRET`) optional, and remove unused `bool` and `provider` helpers.
- `src/app/modules/group/group.service.ts`: Call `io.in(targetUserId).socketsLeave(groupId)` in `removeMemberFromDb` after transaction commit.
- `package.json`: Add `"start": "node dist/server.js"`.
- `src/app/middlewares/global_error_handler.ts`: Map Prisma `P2023` to `400` (`Invalid ID format`).
- `vitest.config.ts`: Exclude `dist/**` and `node_modules/**` so Vitest only runs `src/**/*.test.ts`.
- Add tests: `src/app/modules/group/group.test.ts`, `src/app/modules/message/message.test.ts`, `src/app/modules/presence/presence.test.ts`.
- Formatting & lint: Run `npm run format` and `npm run lint` to achieve 0 lint errors.
- Context sync: Update `.expflow/context/modules.md` to list `account`, `group`, `message`, `presence`.

**Out of scope:**

- `P-SEC-01` (rate limiting on auth endpoints — explicitly excluded by `prompt.md`).

## Affected modules

- `src/app/configs/index.ts`, `package.json`, `vitest.config.ts`
- `src/app/middlewares/global_error_handler.ts`
- `group`, `message`, `presence` modules (`service` + `test` files)
- `.expflow/context/modules.md`

## API changes

- Invalid MongoDB ObjectId (`P2023`) returns `400` instead of `500`.
- `DELETE /api/groups/:groupId/members/:userId` forces removed user's sockets to leave `groupId` room.

## Database changes

None.

## Security considerations

- Removed members immediately stop receiving `message:new` and `typing:update` room broadcasts via `socketsLeave`.

## Acceptance criteria

1. `npm run check` (`tsc --noEmit`) passes.
2. `npm run lint` (`eslint .`) passes with 0 errors.
3. `npm test` (`vitest run`) runs only `src/**/*.test.ts` and passes all tests for `account`, `group`, `message`, and `presence`.
4. `npm run build` (`tsc`) passes and `package.json` includes `"start": "node dist/server.js"`.
5. `.expflow/context/modules.md` lists `account`, `group`, `message`, `presence`.

## Risks and assumptions

- Making `JWT_SECRET` / `CLIENT_URL` work in `configs/index.ts` preserves backward compatibility with `ACCESS_TOKEN` / `FRONT_END_URL` if already set.

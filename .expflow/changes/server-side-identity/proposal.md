---
id: server-side-identity
status: implemented
updated: 2026-12-06
created: 2026-12-06
---

## Feature name

Server-Side Identity Enforcement (REST `req.user` & Socket.IO `socket.data.user`)

## Problem and objective

Implement Issue 2.7 (`docs/milestones/02-authentication-security/issues/07-server-side-identity.md`): ensure all REST and Socket.IO operations derive `userId`/`senderId` exclusively from the verified JWT identity (`req.user` or `socket.data.user`) and never trust client-supplied `userId`/`senderId` fields in request bodies, query params, or socket event payloads.

## Scope

**In scope:**

- Add `getAuthenticatedUserId(req)` in `src/app/utils/identity.ts` to extract the verified `userId` (`req.user?.userId ?? req.user?.accountId`) and throw `AppError('You are not authorized', 401)` if missing.
- Add `getSocketUserId(socket)` in `src/app/modules/account/account.socket.ts` to extract `socket.data.user?.userId` and throw `AppError('Unauthorized', 401)` if missing.
- Refactor `getMeFromDb` and `changePasswordInDb` in `src/app/modules/account/account.service.ts` to use `getAuthenticatedUserId(req)` instead of inline checks.
- Add tests in `src/app/modules/account/account.test.ts` verifying `getAuthenticatedUserId`, `getSocketUserId`, and that `GET /api/auth/me` and `PATCH /api/auth/change-password` ignore spoofed `userId`/`senderId` values in request bodies or query strings.

**Out of scope:**

- Group and message modules (not yet implemented; they will reuse `getAuthenticatedUserId` and `getSocketUserId` when built).
- New REST endpoints or Swagger changes (existing endpoints in `account.swagger.ts` already do not accept `userId`/`senderId` in request schemas).

## Affected modules

- `src/app/utils/identity.ts` (new shared REST identity helper)
- `src/app/modules/account/account.socket.ts` (`getSocketUserId` helper)
- `src/app/modules/account/account.service.ts` (reuse `getAuthenticatedUserId`)
- `src/app/modules/account/account.test.ts` (anti-spoofing & identity helper tests)

## API changes

- No endpoint signature changes. Client-supplied `userId`/`senderId` fields continue to be stripped by `RequestValidator` (Zod) and ignored by identity helpers.

## Database changes

None.

## Security considerations

- Prevents user impersonation / IDOR by deriving `userId`/`senderId` solely from `req.user` (set by `auth()`) or `socket.data.user` (set by `socketAuthMiddleware`).
- Fails closed with `401` if authenticated identity is missing.

## Acceptance criteria

1. `getAuthenticatedUserId(req)` returns the JWT-derived `userId` and throws `401` when `req.user` is absent.
2. `getSocketUserId(socket)` returns `socket.data.user.userId` and throws `401` when `socket.data.user` is absent.
3. `account.service.ts` uses `getAuthenticatedUserId(req)` for authenticated operations.
4. Tests verify that spoofed `userId`/`senderId` in request bodies or query strings cannot impersonate another user.
5. `npm run check` and `npm test` pass.

## Risks and assumptions

- Group and message endpoints do not exist yet; providing `getAuthenticatedUserId` and `getSocketUserId` now establishes the single reusable pattern for those future modules.

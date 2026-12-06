---
id: socket-handshake-auth
status: implemented
updated: 2026-12-06
created: 2026-12-06
---

## Feature name

Socket.IO Handshake JWT Verification (`io.use` middleware)

## Problem and objective

Implement Issue 2.5 (`docs/milestones/02-authentication-security/issues/05-socket-handshake-auth.md`): verify JWTs during the Socket.IO connection handshake using an `io.use()` middleware that reads `socket.handshake.auth.token`, validates it with `jwtHelpers.verifyToken` (`configs.jwt.access_token`), attaches `{ userId, email }` to `socket.data.user`, and rejects unauthenticated connections before they connect.

## Scope

**In scope:**

- Create `socketAuthMiddleware` in `src/app/modules/account/account.socket.ts` (following the modular pattern under `src/app/modules/account/`).
- Register `io.use(socketAuthMiddleware)` inside `initSocketIO` in `src/app/lib/socket.ts`.
- Read `socket.handshake.auth?.token` (supporting raw JWT and optional `Bearer ` prefix), verify via `jwtHelpers.verifyToken<JwtPayloadType>`, extract `userId` (`payload.userId ?? payload.accountId`), attach `socket.data.user = { userId, email: payload.email }`, and call `next(err)` on missing/invalid/expired tokens.
- Add unit tests (e.g., `src/app/modules/account/account.socket.test.ts` or in `account.test.ts`) covering valid token, missing token, invalid token, and expired token.

**Out of scope:**

- Socket.IO room joining, messaging events, or presence tracking (future milestones).
- REST Swagger path entries (Socket.IO uses WebSocket/Engine.IO handshakes rather than REST endpoints; a brief note can be included in the `Auth` tag description if desired).

## Affected modules

- `account` module (`src/app/modules/account/account.socket.ts`, `src/app/modules/account/account.test.ts`)
- Socket initialization (`src/app/lib/socket.ts`)

## API changes

- Socket.IO handshake now requires `auth: { token: "<JWT>" }`.
- Connections without a valid token are rejected with `connect_error`.
- Authenticated sockets have `socket.data.user` populated with `{ userId: string, email: string }`.

## Database changes

None.

## Security considerations

- Reuses `jwtHelpers.verifyToken` (`HS256` algorithm enforcement) and `configs.jwt.access_token`.
- Rejects connections before any socket event handlers can run if the token is missing, malformed, expired, or lacks `userId`/`accountId`.
- Never logs raw JWTs.

## Acceptance criteria

1. `initSocketIO` registers `io.use(socketAuthMiddleware)`.
2. `socketAuthMiddleware` reads `socket.handshake.auth.token` and verifies it via `jwtHelpers.verifyToken`.
3. Valid tokens attach `{ userId, email }` to `socket.data.user` and call `next()`.
4. Missing, invalid, or expired tokens pass an `Error` to `next(err)`, rejecting the connection.
5. `npm run check` and `npm test` pass.

## Risks and assumptions

- Issue 2.5 references `JWT_SECRET`, while this codebase uses `configs.jwt.access_token` (`ACCESS_TOKEN`) consistently across `JWT.ts`, `auth.ts`, and `account.service.ts`. `socketAuthMiddleware` uses `configs.jwt.access_token` so tokens issued by `POST /api/auth/login` work seamlessly with Socket.IO.

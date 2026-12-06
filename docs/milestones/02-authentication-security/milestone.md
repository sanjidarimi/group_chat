# Milestone 2: Authentication & Security

**Status:** Pending  
**Order:** 2

## Description

Secure registration, login, and profile retrieval with bcrypt password hashing plus Socket.io handshake authentication. All endpoints except `/api/auth/register` and `/api/auth/login` require `Authorization: Bearer <token>`. Socket connections without a valid JWT are rejected.

## Issues

| #   | Issue                                                                                                      | Status  |
| --- | ---------------------------------------------------------------------------------------------------------- | ------- |
| 2.1 | [Implement POST /api/auth/register (public)](./issues/01-auth-register.md)                                 | Pending |
| 2.2 | [Implement POST /api/auth/login (public) with JWT issuance](./issues/02-auth-login.md)                     | Pending |
| 2.3 | [Implement GET /api/auth/me (protected profile retrieval)](./issues/03-auth-me.md)                         | Pending |
| 2.4 | [Implement bcrypt password hashing](./issues/04-auth-bcrypt-hashing.md)                                    | Pending |
| 2.5 | [Implement Socket.io handshake JWT verification (io.use middleware)](./issues/05-socket-handshake-auth.md) | Pending |
| 2.6 | [Implement REST auth middleware (Authorization: Bearer)](./issues/06-rest-auth-middleware.md)              | Pending |
| 2.7 | [Enforce server-side identity from JWT (never trust client payloads)](./issues/07-server-side-identity.md) | Pending |

## Acceptance Criteria (Milestone Complete)

- `POST /api/auth/register` creates a user, hashes the password, returns success without requiring auth.
- `POST /api/auth/login` validates credentials and returns a signed JWT.
- `GET /api/auth/me` returns the authenticated user's profile and rejects missing/invalid tokens.
- Passwords are stored hashed with `bcrypt` (never plain text).
- Socket.io `io.use()` verifies `socket.handshake.auth.token`; unauthenticated connections are rejected.
- REST protected routes reject requests missing a valid `Authorization: Bearer <token>`.
- `senderId`/`userId` is always extracted from the verified JWT payload, never from client event/body payloads.

## Audit

**Status:** Partially implemented.

The existing codebase (`src/app/modules/account/`) implements a robust auth system: `sign-up`/`sign-in`, bcrypt hashing, JWT access + refresh tokens, OTP email verification, password reset, and `GET /me`. However, it does **not** match the `project.docs.md` spec:

- Runs on **PostgreSQL + Prisma 7.x** (spec: MongoDB + Prisma 6.x).
- Uses `User`/`email` model named `Account`; no `name`/`lastSeen` fields as in spec.
- Endpoints are `sign-up`/`sign-in` (spec: `register`/`login`).
- No `Socket.io` handshake authentication (`io.use`).
- Includes flows not in the spec (OTP verification, refresh tokens, social login).

Per the spec, authentication is **partially implemented**; all Milestone 2 issues remain pending.

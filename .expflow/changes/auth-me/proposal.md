---
id: auth-me
status: implemented
updated: 2026-12-06
created: 2026-12-06
---

## Feature name

GET /api/auth/me — protected user profile retrieval & Swagger docs

## Problem and objective

Implement Issue 2.3 (`docs/milestones/02-authentication-security/issues/03-auth-me.md`): a protected `GET /api/auth/me` endpoint in `src/app/modules/account/` that requires a valid `Authorization: Bearer <token>` JWT, extracts `userId` from the verified JWT payload, retrieves the authenticated `User` record excluding `password`, and documents the endpoint in `src/app/modules/account/account.swagger.ts`.

## Scope

**In scope:**

- Support `User` JWT payloads (`{ userId, email }`) in `src/app/middlewares/auth.ts` (preserving existing `Account` token support for backward compatibility) so `auth()` verifies the `Bearer` token and attaches the user identity to `req.user` (or throws `401` on missing/invalid/expired token or missing user).
- Add `getMeFromDb` in `src/app/modules/account/account.service.ts` to fetch `prisma.user.findUnique({ where: { id: userId } })` and return the user profile excluding `password` (throwing `404` or `401` if not found).
- Add `AccountController.getMe` in `src/app/modules/account/account.controller.ts` using `catchAsync` and `manageResponse` (status `200`).
- Register `GET /me` in `src/app/modules/account/account.route.ts` protected by `auth()`.
- Add OpenAPI 3.0 Swagger specification for `GET /api/auth/me` (protected with `AuthorizationToken` security scheme, `200` and `401` responses) in `src/app/modules/account/account.swagger.ts`.
- Add unit/integration tests in `src/app/modules/account/account.test.ts` covering valid Bearer token, missing token (`401`), invalid/expired token (`401`), and password exclusion.

**Out of scope:**

- Updating user profile (`PATCH /api/auth/me` or `/api/profile`).
- Role-based authorization changes beyond `auth()` authentication.
- Modifying Prisma schemas.

## Affected modules

- `src/app/middlewares/auth.ts` — support `userId` JWT payloads from `User` login alongside `accountId` payloads from `Account`.
- `account` module (`src/app/modules/account/account.service.ts`, `account.controller.ts`, `account.route.ts`, `account.swagger.ts`, `account.test.ts`).
- `docs/milestones/02-authentication-security/issues/03-auth-me.md` (status update after verification).

## API changes

- `GET /api/auth/me` (protected, requires `Authorization: Bearer <token>` or `access_token` cookie)
- Success response (`200`): `{ success: true, message: "Profile retrieved successfully", data: { id, name, email, lastSeen, createdAt }, meta: null }`
- Error responses: `401` (`You are not authorized` / `Invalid token` / `Token expired, please try again`) when token is missing, invalid, expired, or user does not exist.

## Database changes

None. Queries existing `User` model in `prisma/schema/schema.prisma`.

## Security considerations

- **Protected route:** `auth()` middleware enforces a valid signed JWT before reaching the controller.
- **Password exclusion:** `password` is never selected or returned in the response.
- **Token verification:** Uses `jwtHelpers.verifyToken` with `configs.jwt.access_token` (HS256, catches expired/malformed tokens cleanly as `401`).
- **Swagger:** Inherits the global `AuthorizationToken` security scheme (unlike `/register` and `/login` which override `security: []`). Note that `swaggerOptions.ts` defines `AuthorizationToken` as header `Authorization` where `Bearer <token>` (or raw token, per `getToken` in `auth.ts`) is accepted.

## Acceptance criteria

1. `GET /api/auth/me` exists and is protected by `auth()`.
2. Missing, malformed, or expired `Authorization: Bearer <token>` returns `401`.
3. Valid token extracts `userId` from the verified JWT payload and returns `200` with the user profile (`id`, `name`, `email`, `lastSeen`, `createdAt`) excluding `password`.
4. `src/app/modules/account/account.swagger.ts` documents `GET /api/auth/me` with `AuthorizationToken` security and `200`/`401` responses; `swaggerJSDoc(swaggerOptions)` includes `/api/auth/me`.
5. `npm run check` and `npm test` pass.

## Risks and assumptions

- **Discrepancy noted:** `src/app/middlewares/auth.ts` currently only checks `prisma.account` (`payload.accountId` + `tokenVersion`), whereas `POST /api/auth/register` and `POST /api/auth/login` operate on `prisma.user` and sign `{ userId, email }`. Extending `auth()` in `src/app/middlewares/auth.ts` to also handle `payload.userId` against `prisma.user` (when `roles.length === 0`) resolves this cleanly while keeping `Account` auth intact.

---
id: rest-auth-middleware
status: implemented
updated: 2026-12-06
created: 2026-12-06
---

## Feature name

REST Auth Middleware (`Authorization: Bearer <token>`) Across `/api` Routes

## Problem and objective

Implement Issue 2.6 (`docs/milestones/02-authentication-security/issues/06-rest-auth-middleware.md`): ensure all REST endpoints under `/api` are protected by the JWT authentication middleware (`auth()`), excluding `POST /api/auth/register` and `POST /api/auth/login`, and ensure `req.user` includes `userId` and missing/malformed/invalid/expired tokens return `401`.

## Scope

**In scope:**

- Update `AuthUser` in `src/app/utils/JWT.ts` and `src/app/middlewares/auth.ts` so `req.user` includes `userId` (alongside `accountId`, `email`, `role`).
- Ensure `getToken` in `src/app/middlewares/auth.ts` cleanly handles `Authorization: Bearer <token>` (trimming whitespace and rejecting empty/malformed Bearer values with `401`).
- Apply `auth()` at the `/api` router level in `src/routes.ts` for all `/api/*` routes except `POST /auth/register` and `POST /auth/login`, while keeping route-level `auth()` on protected routes in `account.route.ts`.
- Add integration tests in `src/app/modules/account/account.test.ts` verifying `/api/auth/register` and `/api/auth/login` are accessible without `Authorization`, while protected `/api/*` endpoints reject missing, malformed, or expired `Bearer` tokens with `401` and attach `req.user.userId` on valid tokens.

**Out of scope:**

- Changing Swagger UI (`/docs`) or root health check (`GET /`) in `src/app.ts`.
- Adding new business endpoints or modifying Prisma schemas.

## Affected modules

- `src/app/utils/JWT.ts` (`AuthUser` type)
- `src/app/middlewares/auth.ts` (`getToken` and `req.user.userId`)
- `src/routes.ts` (apply `auth()` to `/api` excluding `POST /auth/register` and `POST /auth/login`)
- `src/app/modules/account/account.test.ts` (tests for router-level exclusion and `Bearer` validation)

## API changes

- All `/api/*` endpoints except `POST /api/auth/register` and `POST /api/auth/login` require a valid JWT (`Authorization: Bearer <token>`).
- Swagger docs in `src/app/modules/account/account.swagger.ts` already reflect this (`security: []` on `/register` and `/login`, `AuthorizationToken` on `/me` and `/change-password`).

## Database changes

None.

## Security considerations

- Fail-closed default: any new `/api/*` route added in `src/routes.ts` is automatically protected unless explicitly excluded.
- Missing, malformed, invalid, or expired `Bearer` tokens return `401`.

## Acceptance criteria

1. `auth()` validates `Authorization: Bearer <token>` and attaches `userId` to `req.user`.
2. Missing, malformed, invalid, or expired tokens return `401`.
3. `POST /api/auth/register` and `POST /api/auth/login` are excluded from the middleware and remain publicly accessible.
4. Protected routes under `/api` (such as `GET /api/auth/me` and `PATCH /api/auth/change-password`) require a valid token.
5. `npm run check` and `npm test` pass.

## Risks and assumptions

- `src/app/middlewares/auth.ts` currently also falls back to `access_token` cookie and raw `Authorization` header (used by Swagger UI's `apiKey` header input). Keeping `Bearer <token>` primary while rejecting empty/invalid tokens preserves Swagger UI compatibility.

---
id: auth-login
status: implemented
updated: 2026-12-06
created: 2026-12-06
---

## Feature name

POST /api/auth/login — public user login with JWT issuance & Swagger docs

## Problem and objective

Implement Issue 2.2 (`docs/milestones/02-authentication-security/issues/02-auth-login.md`): a public `POST /api/auth/login` endpoint in `src/app/modules/account/` that authenticates a user by `email` and `password` against the stored bcrypt hash on `User`, issues a signed JWT, prevents email enumeration on invalid credentials, and adds OpenAPI 3.0 Swagger documentation in `src/app/modules/account/account.swagger.ts`.

## Scope

**In scope:**

- Add `loginSchema` (`{ email, password }`) and `LoginInput` type in `src/app/modules/account/account.validation.ts`.
- Add `loginUserIntoDb` (or `login`) in `src/app/modules/account/account.service.ts` to look up `User` by `email`, verify `password` with `bcrypt.compare`, throw a uniform `401` `AppError('Invalid email or password', 401)` on failure (no email enumeration), and return a signed JWT plus sanitized user object (excluding `password`).
- Add `AccountController.login` in `src/app/modules/account/account.controller.ts` using `catchAsync` and `manageResponse` (status `200`).
- Register `POST /login` in `src/app/modules/account/account.route.ts` with `RequestValidator(loginSchema)` and no auth middleware (public endpoint).
- Add OpenAPI 3.0 Swagger schemas and path for `POST /api/auth/login` (with `security: []`, `200` and `401`/`400` responses) in `src/app/modules/account/account.swagger.ts` (already wired into `src/swaggerOptions.ts`).
- Add unit/integration tests covering valid login, invalid email, wrong password, uniform error message, and validation errors.

**Out of scope:**

- Refresh token rotation, logout, OTP verification, forgot/reset password, or social login.
- Modifying Prisma schemas (`User` model already has `email @unique` and `password`).
- Modifying existing `POST /api/auth/register` behavior.

## Affected modules

- `account` module (`src/app/modules/account/account.validation.ts`, `account.service.ts`, `account.controller.ts`, `account.route.ts`, `account.swagger.ts`)
- `src/swaggerOptions.ts` (already imports `accountSwaggerPaths` and `accountSwaggerSchemas` from `account.swagger.ts`)
- `docs/milestones/02-authentication-security/issues/02-auth-login.md` (status update after verification)

## API changes

- `POST /api/auth/login` (public, no `Authorization` header required)
- Request body: `{ email: string, password: string }`
- Success response (`200`): `{ success: true, message: "Login successful", data: { accessToken: string, user: { id, name, email, lastSeen, createdAt } }, meta: null }`
- Error responses: `400` on invalid request body (Zod), `401` (`Invalid email or password`) on non-existent email or mismatched password.

## Database changes

None. Uses the existing `User` model in `prisma/schema/schema.prisma`.

## Security considerations

- **No email enumeration:** Return the exact same `401` error message (`Invalid email or password`) for both unknown email and wrong password. Perform a dummy `bcrypt.compare` (or constant-time path) when user is not found to avoid timing side-channels.
- **Password exclusion:** Never include `password` in the response payload.
- **JWT signing:** Reuse `jwtHelpers.generateToken` from `src/app/utils/JWT.ts` with `configs.jwt.access_token` and `configs.jwt.access_expires` (or confirm `JWT_SECRET`/`JWT_EXPIRES_IN` env mapping — see Risks and assumptions).
- **Swagger:** Explicitly set `security: []` on `POST /api/auth/login` so Swagger UI does not require an `Authorization` header.

## Acceptance criteria

1. `POST /api/auth/login` exists and is publicly accessible without an `Authorization` header.
2. Request body `{ email, password }` is validated with Zod; missing/invalid fields return `400`.
3. Valid credentials return `200` with a signed JWT and user object excluding `password`.
4. Non-existent email and incorrect password both return `401` with the same generic error message (`Invalid email or password`) and comparable timing.
5. `src/app/modules/account/account.swagger.ts` documents `POST /api/auth/login` with `security: []` and `swaggerJSDoc(swaggerOptions)` includes `/api/auth/login`.
6. `npm run check` and tests pass.

## Risks and assumptions

- **Env variable naming:** Issue 2.2 mentions `JWT_SECRET` and `JWT_EXPIRES_IN`, whereas `src/app/configs/index.ts` currently defines `configs.jwt.access_token` (`ACCESS_TOKEN`) and `configs.jwt.access_expires` (`ACCESS_EXPIRES`). Reusing `configs.jwt.access_token` and `configs.jwt.access_expires` keeps existing config validation intact; if `JWT_SECRET`/`JWT_EXPIRES_IN` env vars are also expected, `configs/index.ts` can fall back to them.
- **Model choice:** `account.service.ts` currently registers against `prisma.user` (not `prisma.account`), so login will query `prisma.user` to stay consistent with `POST /api/auth/register`.

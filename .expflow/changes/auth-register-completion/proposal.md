---
id: auth-register-completion
status: proposed
created: 2026-12-06
---

## Feature name

Complete Issue 2.1 (`POST /api/auth/register`) & Account Swagger Documentation

## Problem and objective

The core `POST /api/auth/register` endpoint (`account.route.ts`, `account.controller.ts`, `account.service.ts`, `account.validation.ts`) has already been implemented, but several pending items remain to complete Issue 2.1 (`docs/milestones/02-authentication-security/issues/01-auth-register.md`) and `prompt.md`:

1. `src/app/modules/account/account.swagger.ts` is currently empty and not wired into `src/swaggerOptions.ts`.
2. Automated tests (`src/app/modules/account/account.test.ts`) are missing, so the acceptance criteria (public access, validation errors, bcrypt password hashing, duplicate email handling, password exclusion) are not yet verified by `npm test`.
3. `docs/milestones/02-authentication-security/issues/01-auth-register.md` is still marked `Pending`.

The objective is to add clean, optimized OpenAPI 3.0 Swagger documentation in `src/app/modules/account/account.swagger.ts` integrated with `src/swaggerOptions.ts`, add unit/integration tests for `POST /api/auth/register`, and update the issue status upon verification.

## Scope

**In scope:**

- Document `POST /api/auth/register` in `src/app/modules/account/account.swagger.ts` (request body `{ name, email, password }`, `201` success response excluding password, `400` validation error, `409` duplicate email conflict, and `security: []` override since registration is public).
- Register the account Swagger definitions in `src/swaggerOptions.ts` (`paths` and reusable `components.schemas` if appropriate) so `/docs` renders cleanly in both TypeScript dev (`tsx`) and compiled JS (`dist/`).
- Add automated tests in `src/app/modules/account/account.test.ts` covering validation, password hashing, user creation without returning `password`, public access (no `Authorization` header), and duplicate email error handling.
- Update `docs/milestones/02-authentication-security/issues/01-auth-register.md` status once verified.

**Out of scope:**

- Login, refresh tokens, sessions, OTP, email verification, or password reset.
- Modifying the Prisma `User` schema or existing registration business logic unless a bug is uncovered during testing.
- Adding rate-limiting infrastructure not yet present in `src/app/middlewares/`.

## Affected modules

- `account` module (`src/app/modules/account/account.swagger.ts`, `src/app/modules/account/account.test.ts`)
- Swagger configuration (`src/swaggerOptions.ts`)
- Milestone issue doc (`docs/milestones/02-authentication-security/issues/01-auth-register.md`)

## API changes

- No runtime endpoint signature changes (`POST /api/auth/register` remains public).
- Swagger UI (`/docs`) will now expose `POST /api/auth/register` under an `Auth` / `Account` tag with `security: []` (no `Authorization` header required) and typed request/response schemas.

## Database changes

None.

## Security considerations

- Swagger documentation must explicitly set `security: []` on `POST /api/auth/register` so it accurately reflects a public endpoint while keeping the global `AuthorizationToken` security scheme intact for protected routes.
- Example responses in Swagger must never include a `password` field.
- Tests must verify that `AccountService.createAccountIntoDb` hashes the password with `bcrypt` and omits `password` from the returned object.

## Acceptance criteria

1. `src/app/modules/account/account.swagger.ts` defines OpenAPI 3.0 documentation for `POST /api/auth/register` (request body, 201/400/409 responses, `security: []`).
2. `src/swaggerOptions.ts` imports/registers `account.swagger.ts` cleanly and `swaggerJSDoc(swaggerOptions)` generates a valid OpenAPI spec containing `/api/auth/register`.
3. `npm run check` (`tsc --noEmit`) and `npm run lint` pass with no errors.
4. `npm test` passes all tests in `src/app/modules/account/account.test.ts` covering validation, password hashing, password omission, public access, and duplicate email handling.
5. `docs/milestones/02-authentication-security/issues/01-auth-register.md` is updated to reflect completion after verification.

## Risks and assumptions

- `src/swaggerOptions.ts` currently uses `apis: []` and `paths: {}`. Importing typed OpenAPI path/schema objects directly from `account.swagger.ts` into `src/swaggerOptions.ts` avoids `swagger-jsdoc` filesystem glob issues between `src/*.ts` (dev) and `dist/*.js` (build).
- Assumes `prisma` can be mocked in unit tests for `account.test.ts` so tests run reliably without requiring a live database connection.

---
id: auth-register
status: implemented
updated: 2026-12-05
created: 2026-12-05
---

## Feature name

POST /api/auth/register — public user registration

## Problem and objective

Implement a public `POST /api/auth/register` endpoint that allows a new user to create an account. The endpoint must not require authentication, must hash the password with bcrypt before storage, enforce email uniqueness, and return the created user without exposing the password hash.

## Scope

**In scope:**

- Register `POST /api/auth/register` route in the account module under `/api/auth`.
- Zod validation for request body `{ name, email, password }`.
- Controller handler using the existing `catchAsync` + `manageResponse` pattern.
- Service logic to hash the password with bcrypt and create a `User` record in Prisma.
- Email uniqueness enforcement (duplicate email returns an error via the global error handler).
- Response excludes the `password` field.

**Out of scope:**

- Login/sign-in, token issuance, session creation.
- Email verification, OTP, password reset.
- Social login.
- Any changes to existing routes, models, or middleware.

## Affected modules

- `account` module (`src/app/modules/account/`) — route, controller, service, validation.
- Prisma `User` model (`prisma/schema/schema.prisma`) — no schema change needed; `email` is already `@unique`.
- Rate limiting (existing `rateLimiters` middleware) — apply an auth sign-up limiter if one exists; otherwise note as a follow-up.

## API changes

- `POST /api/auth/register` (public, no auth required)
- Request body: `{ name: string, email: string, password: string }`
- Success response (201): `{ success: true, message: "Account created successfully", data: { id, name, email, createdAt } }`
- Error responses handled by existing global error handler (400 validation, 409 duplicate email via Prisma P2002).

## Database changes

None. The `User` model already exists with `email @unique` and `password String`. No migration required.

## Security considerations

- Password must be hashed with bcrypt before storage (bcrypt is already a dependency but unused in `src/`).
- Never return the `password` hash in the response.
- No `Authorization` header required (public endpoint).
- Apply rate limiting for the sign-up endpoint to prevent abuse.
- Validate all external input with Zod (never trust client-provided data).

## Acceptance criteria

1. Route `POST /api/auth/register` exists and responds without an `Authorization` header.
2. Request body `{ name, email, password }` is validated with Zod; missing/invalid fields return 400.
3. A `User` record is created with the `password` hashed using bcrypt.
4. Duplicate `email` registration returns an error (Prisma unique constraint → 409 via global error handler).
5. Success response includes the created user without the `password` field.
6. No existing files are modified unrelated to this feature.

## Risks and assumptions

- The issue specifies creating a `User` record, while the auth module context (`modules/auth.md`) references `Account` services. The `User` model is used per the issue requirement; this should be confirmed before implementation.
- bcrypt is installed but not yet imported anywhere in `src/`; a password hashing utility may need to be created or inlined in the service.
- Rate limiter for sign-up may need to be added in `src/app/middlewares/rate_limiter.ts` if none exists for registration.

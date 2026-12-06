---
id: auth-bcrypt-hashing
status: implemented
updated: 2026-12-06
created: 2026-12-06
---

## Feature name

Bcrypt Password Hashing Configuration, Utility & Change-Password Endpoint

## Problem and objective

Complete Issue 2.4 (`docs/milestones/02-authentication-security/issues/04-auth-bcrypt-hashing.md`): `bcrypt` hashing on registration and `bcrypt.compare` on login are already in place, but salt rounds are currently hardcoded (`12`), there is no shared password utility, and there is no password-change endpoint (`bcrypt` on password change). This proposal centralizes bcrypt hashing/comparison with configurable salt rounds (`>= 10` in non-test environments, `4` in tests), adds a protected `PATCH /api/auth/change-password` endpoint in `src/app/modules/account/`, documents it in `account.swagger.ts`, and adds tests.

## Scope

**In scope:**

- Add `BCRYPT_SALT_ROUNDS` (optional env var defaulting to `12`, validated `>= 10` outside `test`, or `4` in `test`) in `src/app/configs/index.ts` (or a dedicated `src/app/utils/password.ts` helper using `configs.is_test ? 4 : 12`).
- Create `src/app/utils/password.ts` exporting `hashPassword(plain)` and `comparePassword(plain, hash)` so registration, login, and password change reuse one shared helper.
- Refactor `createAccountIntoDb` and `loginIntoDb` in `src/app/modules/account/account.service.ts` to use `hashPassword` and `comparePassword`.
- Add `changePasswordSchema` (`{ currentPassword, newPassword }`) in `src/app/modules/account/account.validation.ts`.
- Add `changePasswordInDb` in `src/app/modules/account/account.service.ts`, `AccountController.changePassword` in `account.controller.ts`, and protected `PATCH /change-password` (`auth()`, `RequestValidator(changePasswordSchema)`) in `account.route.ts`.
- Document `PATCH /api/auth/change-password` in `src/app/modules/account/account.swagger.ts` (with `AuthorizationToken` security, `200`, `400`, `401` responses).
- Add tests in `src/app/modules/account/account.test.ts` covering `hashPassword`/`comparePassword` and `PATCH /api/auth/change-password`.

**Out of scope:**

- Forgot-password / reset-password email OTP flows.
- Logging middleware changes (existing `req` logging does not log request bodies).
- Modifying Prisma `User` schema.

## Affected modules

- `src/app/configs/index.ts` (optional `BCRYPT_SALT_ROUNDS` config)
- `src/app/utils/password.ts` (new shared bcrypt helper)
- `account` module (`account.validation.ts`, `account.service.ts`, `account.controller.ts`, `account.route.ts`, `account.swagger.ts`, `account.test.ts`)

## API changes

- `PATCH /api/auth/change-password` (protected, requires `Authorization: Bearer <token>`)
- Request body: `{ currentPassword: string, newPassword: string }` (`newPassword` min 8 chars)
- Success response (`200`): `{ success: true, message: "Password changed successfully", data: null, meta: null }`
- Error responses: `400` validation error, `401` missing/invalid token or incorrect `currentPassword`.

## Database changes

None. Updates `User.password` on the existing `User` model.

## Security considerations

- Salt rounds are `>= 10` (default `12`) in development/production and `4` in test mode for fast test execution.
- `currentPassword` must be verified with `bcrypt.compare` before hashing and saving `newPassword`.
- Password hashes are never returned in API responses or written to logs.

## Acceptance criteria

1. `hashPassword` and `comparePassword` in `src/app/utils/password.ts` use `bcrypt` with configured salt rounds (`>= 10` in non-test environments).
2. Registration, login, and password change all use `hashPassword` / `comparePassword`.
3. `PATCH /api/auth/change-password` requires `auth()`, verifies `currentPassword`, hashes `newPassword`, and never returns `password`.
4. `src/app/modules/account/account.swagger.ts` documents `PATCH /api/auth/change-password` with `AuthorizationToken` security.
5. `npm run check` and `npm test` pass.

## Risks and assumptions

- Assumes existing `account.test.ts` mocks `configs/index.js`; adding `bcrypt_salt_rounds` to `configs` requires updating the test mock if `configs.bcrypt_salt_rounds` is read directly.

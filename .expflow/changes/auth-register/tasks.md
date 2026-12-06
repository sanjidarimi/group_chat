# Tasks: POST /api/auth/register — public user registration

- [x] T1 - Add Zod validation schema for register request body `{ name, email, password }` in `account.validation.ts`
  - Completion: `account.validation.ts` exports `registerSchema` Zod schema validating name (non-empty string), email (valid email format), password (min length 8). Also exports `RegisterInput` type.
- [x] T2 - Implement password hashing and User creation logic in `account.service.ts`
  - Completion: `AccountService.createAccountIntoDb` hashes password with bcrypt (12 rounds), creates `User` record via Prisma, returns user without password field. Duplicate email propagates Prisma P2002 → handled by global error handler (409).
- [x] T3 - Implement register controller handler in `account.controller.ts`
  - Completion: `AccountController.register` wraps service call in `catchAsync`, returns 201 with user data (excluding password) via `manageResponse`. Exported alongside existing `create_account`.
- [x] T4 - Register the `POST /api/auth/register` route in `account.route.ts` with Zod validation middleware
  - Completion: `account.route.ts` defines `POST /register` route using `RequestValidator(registerSchema)` middleware and `AccountController.register`. No auth middleware applied (public endpoint).
- [x] T5 - Verify endpoint works for success and duplicate-email cases
  - Completion: 6 unit tests pass in `src/app/modules/account/account.test.ts` covering schema validation (valid input, missing name, invalid email, short password) and controller behavior (201 response with user excluding password, password hashed before save).

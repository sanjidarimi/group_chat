# Tasks: POST /api/auth/login — public user login with JWT issuance & Swagger

- [x] T1 - Add `loginSchema` and `LoginInput` in `src/app/modules/account/account.validation.ts`
  - Completion: `account.validation.ts` exports `loginSchema` validating `email` (valid email) and `password` (non-empty string), plus `LoginInput` type.
- [x] T2 - Implement `loginIntoDb` in `src/app/modules/account/account.service.ts`
  - Completion: Queries `prisma.user.findUnique({ where: { email } })`, compares password via `bcrypt.compare` (with dummy compare on missing user to prevent timing enumeration), throws `AppError('Invalid email or password', 401)` on failure, signs JWT via `jwtHelpers.generateToken`, and returns `{ accessToken, user }` without `password`.
- [x] T3 - Add `AccountController.login` and `POST /login` route
  - Completion: `account.controller.ts` exports `login` wrapped in `catchAsync` returning `200` via `manageResponse`; `account.route.ts` mounts `POST /login` with `RequestValidator(loginSchema)` and no auth middleware.
- [x] T4 - Add Swagger docs for `POST /api/auth/login` in `src/app/modules/account/account.swagger.ts`
  - Completion: `account.swagger.ts` adds `LoginRequest`, `LoginSuccessResponse`, and `/api/auth/login` `post` path with `security: []`; `swaggerJSDoc(swaggerOptions)` includes `/api/auth/login`.
- [x] T5 - Verify type-check, Swagger spec, and tests
  - Completion: `npm run check` passes, `swaggerJSDoc(swaggerOptions)` outputs `/api/auth/login`, and `npm test` passes all 4 tests in `src/app/modules/account/account.test.ts`.

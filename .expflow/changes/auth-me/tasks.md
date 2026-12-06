# Tasks: GET /api/auth/me — protected user profile retrieval & Swagger

- [x] T1 - Extend `auth()` in `src/app/middlewares/auth.ts` to support `User` JWT payloads (`userId`)
  - Completion: `auth()` verifies JWT via `jwtHelpers.verifyToken`; if `payload.userId` is present (and no `Account`-only roles are required), looks up `prisma.user` and attaches `req.user` (throwing `401` if missing). Existing `Account` flow remains unchanged.
- [x] T2 - Implement `getMeFromDb` in `src/app/modules/account/account.service.ts`
  - Completion: Fetches `prisma.user.findUnique({ where: { id: userId } })` excluding `password`, throwing `401` `AppError` if not found.
- [x] T3 - Add `AccountController.getMe` and `GET /me` route
  - Completion: `account.controller.ts` exports `getMe` returning `200` via `manageResponse`; `account.route.ts` mounts `GET /me` with `auth()` middleware.
- [x] T4 - Add Swagger docs for `GET /api/auth/me` in `src/app/modules/account/account.swagger.ts`
  - Completion: `account.swagger.ts` adds `GetMeSuccessResponse` and `/api/auth/me` `get` path using `AuthorizationToken` security; `swaggerJSDoc(swaggerOptions)` includes `/api/auth/me`.
- [x] T5 - Add tests in `src/app/modules/account/account.test.ts` and verify
  - Completion: `npm run check` and `npm test` pass (7/7 tests in `account.test.ts`), covering valid `Bearer` token, missing token (`401`), invalid token (`401`), and password exclusion.

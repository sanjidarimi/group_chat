# Tasks: REST Auth Middleware (`Authorization: Bearer <token>`)

- [x] T1 - Include `userId` in `AuthUser` (`src/app/utils/JWT.ts`) and `req.user` in `src/app/middlewares/auth.ts`
  - Completion: `req.user` includes `userId` for authenticated `User` and `Account` tokens; empty/malformed `Bearer` headers return `401`.
- [x] T2 - Protect `/api` routes in `src/routes.ts` excluding `POST /auth/register` and `POST /auth/login`
  - Completion: `appRouter` applies `auth()` to all `/api/*` requests except `POST /auth/register` and `POST /auth/login`.
- [x] T3 - Add tests in `src/app/modules/account/account.test.ts` and verify
  - Completion: `npm run check` and `npm test` pass (`src/app/modules/account/account.test.ts` 17/17), verifying public access for `/register` & `/login`, `401` for missing/malformed/expired `Bearer` tokens, and `req.user.userId` attachment.

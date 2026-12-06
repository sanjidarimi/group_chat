# Tasks: Bcrypt Password Hashing Configuration, Utility & Change-Password Endpoint

- [x] T1 - Add `bcrypt_salt_rounds` config and `src/app/utils/password.ts` helper
  - Completion: `configs/index.ts` exposes `bcrypt_salt_rounds` (`>= 10` in non-test, `4` in test by default); `src/app/utils/password.ts` exports `hashPassword` and `comparePassword`.
- [x] T2 - Add `changePasswordSchema` in `src/app/modules/account/account.validation.ts`
  - Completion: Exports `changePasswordSchema` (`currentPassword` non-empty, `newPassword` min 8 chars) and `ChangePasswordInput`.
- [x] T3 - Update `account.service.ts` to use `password.ts` and implement `changePasswordInDb`
  - Completion: `createAccountIntoDb` and `loginIntoDb` use `hashPassword`/`comparePassword`; `changePasswordInDb` verifies `currentPassword`, hashes `newPassword`, updates `prisma.user`, and returns `null`.
- [x] T4 - Add `AccountController.changePassword`, `PATCH /change-password` route, and Swagger docs
  - Completion: Protected `PATCH /api/auth/change-password` route works and is documented in `account.swagger.ts` with `AuthorizationToken` security.
- [x] T5 - Add tests in `src/app/modules/account/account.test.ts` and verify
  - Completion: `npm run check`, `npm test` (10/10 tests in `account.test.ts`), and `swaggerJSDoc(swaggerOptions)` pass.

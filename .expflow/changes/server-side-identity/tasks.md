# Tasks: Server-Side Identity Enforcement

- [x] T1 - Create `getAuthenticatedUserId` in `src/app/utils/identity.ts` and `getSocketUserId` in `src/app/modules/account/account.socket.ts`
  - Completion: `getAuthenticatedUserId(req)` returns `req.user.userId ?? req.user.accountId` or throws `401`; `getSocketUserId(socket)` returns `socket.data.user.userId` or throws `401`.
- [x] T2 - Refactor `account.service.ts` (`getMeFromDb`, `changePasswordInDb`) to use `getAuthenticatedUserId`
  - Completion: Inline `req.user` checks in `account.service.ts` are replaced with `getAuthenticatedUserId(req)`.
- [x] T3 - Add anti-spoofing and identity helper tests in `src/app/modules/account/account.test.ts` and verify
  - Completion: `npm run check` and `npm test` pass (`src/app/modules/account/account.test.ts` 20/20), verifying `getAuthenticatedUserId`, `getSocketUserId`, and spoofed `userId`/`senderId` rejection/ignoring.

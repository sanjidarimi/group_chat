# Tasks: Socket.IO Handshake JWT Verification (`io.use` middleware)

- [x] T1 - Create `socketAuthMiddleware` in `src/app/modules/account/account.socket.ts`
  - Completion: Exports `socketAuthMiddleware` (and `SocketUser` type) reading `socket.handshake.auth?.token`, verifying via `jwtHelpers.verifyToken`, setting `socket.data.user = { userId, email }`, and calling `next(err)` on missing/invalid/expired tokens.
- [x] T2 - Register `io.use(socketAuthMiddleware)` in `src/app/lib/socket.ts`
  - Completion: `initSocketIO` registers `io.use(socketAuthMiddleware)` before returning `io`.
- [x] T3 - Add tests for `socketAuthMiddleware` and `initSocketIO` handshake auth
  - Completion: `npm run check` and `npm test` pass (`src/app/modules/account/account.test.ts` 14/14), covering valid token (`socket.data.user.userId` populated), missing token, invalid token, and expired token.

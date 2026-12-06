# Tasks: Implement Audit Pending Work

- [x] T1 - Align `src/app/configs/index.ts` with `.env.example`, remove unused `bool`/`provider`, and add `"start"` in `package.json` (`P-AUTH-01`, `P-DEV-01`)
  - Completion: `configs/index.ts` accepts `JWT_SECRET`/`JWT_EXPIRES_IN`/`CLIENT_URL` (or `ACCESS_TOKEN`/`ACCESS_EXPIRES`/`FRONT_END_URL`), has no unused vars, and `package.json` has `"start": "node dist/server.js"`.
- [x] T2 - Add `io.in(targetUserId).socketsLeave(groupId)` in `group.service.ts` and `P2023` -> `400` in `global_error_handler.ts` (`P-SOCK-01`, `P-VAL-01`)
  - Completion: `removeMemberFromDb` forces removed sockets to leave `groupId`; `globalErrorHandler` returns `400` for Prisma `P2023`.
- [x] T3 - Add `vitest.config.ts` excluding `dist/**` and add tests in `group.test.ts`, `message.test.ts`, and `presence.test.ts` (`P-TEST-01`)
  - Completion: `npm test` runs only `src/**/*.test.ts` and passes all tests across `account`, `group`, `message`, and `presence`.
- [x] T4 - Format, lint, build, and sync `.expflow/context/modules.md` (`P-DOC-01`, `P-DOC-02`)
  - Completion: `npm run check`, `npm run lint`, `npm test` (4 files, 33 tests), and `npm run build` all pass with 0 errors, and `.expflow/context/modules.md` is updated.

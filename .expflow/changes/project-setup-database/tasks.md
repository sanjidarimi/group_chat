# Tasks: Project Setup & Database Schema

- [x] T1 - Fix Prisma client initialization to drop the pg adapter
  - Completion: `src/app/lib/prisma.ts` no longer imports `@prisma/adapter-pg` or `PrismaPg`; it instantiates `PrismaClient` directly; `prisma validate` passes.

- [x] T2 - Add User, Group, GroupMember, Message models to schema.prisma
  - Completion: All four models exist with exact fields; `email` and `inviteCode` unique; compound unique on `GroupMember(groupId, userId)`; `role`/`type` enums; relations defined; `prisma validate` passes.

- [ ] T3 - Create .env.example
  - Completion: `.env.example` exists at project root documenting PORT, NODE_ENV, DATABASE_URL, JWT_SECRET, JWT_EXPIRES_IN, CLIENT_URL with descriptions and examples matching `project.docs.md`.

- [x] T4 - Install socket.io and initialize Socket.io server
  - Completion: `socket.io` added to `package.json` and installed; Socket.io server instantiated and bound to the same HTTP server as Express; importable without circular dependencies; server starts on `configs.port` without crash.

- [ ] T5 - Generate Prisma client and push schema to MongoDB
  - Completion: `npx prisma generate` runs without errors and produces `node_modules/@prisma/client` (DONE). `npx prisma db push` and smoke test are BLOCKED: no MongoDB replica set is available in this environment (no `mongod`, no MongoDB container, `mongodb` driver not installed). Requires a MongoDB replica set reachable via `DATABASE_URL` per issue 05 / proposal risks.

- [ ] T6 - Validate, typecheck, and build
  - Completion: `prisma validate` passes (DONE). `tsc --noEmit` and `npm run build` are BLOCKED by pre-existing breakage unrelated to this change: `src/app/modules/` is empty, yet `src/routes.ts` imports `./app/modules/account/account.route.js` and `src/swaggerOptions.ts` imports `./app/modules/account/account.swagger.js` + `./app/modules/profile/profile.swagger.js`. Context `modules.md` lists account/profile as "Implemented" but the source files are absent (stale context discrepancy). Resolving these missing modules is outside this change's scope (would invent auth business logic); flagged for the user.

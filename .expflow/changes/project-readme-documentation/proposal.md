---
id: project-readme-documentation
status: implemented
created: 2026-12-06
updated: 2026-12-06
---

# Project README Documentation

## Problem and objective

The repository root contains an empty `README.md`. Existing documentation is split between `docs/project.docs.md`, `docs/audit/PROJECT_AUDIT.md`, `docs/audit/PENDING_WORK.md`, milestone files, and stale `.expflow/context/*` documents. Several of these references are out of date (for example `.expflow/context/project.md` says PostgreSQL, and the audit predates the current test files and `member:removed` `socketsLeave` fix).

Objective: produce one accurate, maintainable root `README.md` that serves as the primary technical documentation and development rulebook for human developers and future AI agents, derived from the current source code.

## Scope

In scope:

- Inspect the entire repository: `src/`, `prisma/`, `package.json`, `.env.example`, Docker files, tests, Swagger definitions, `docs/`, and `.expflow/`.
- Create/overwrite only the root `README.md`.
- Document: overview, architecture, structure, setup, database, auth/authz, modules, REST API, Socket.IO, business logic, validation/errors, testing, security, development rules, AI agent rules, status, roadmap, troubleshooting.
- Include Mermaid diagrams for architecture, ER model, and a representative message flow.
- Clearly separate implemented, tested, untested, pending, and known-broken behavior.

Out of scope:

- Any source code, schema, `package.json`, environment, dependency, or documentation change other than root `README.md`.
- Fixing any issue discovered during inspection.
- Inventing endpoints, events, env vars, fields, or features.

## Affected modules

- Documentation only. All runtime modules are inspection targets:
  - `account` (`/api/auth`, Socket.IO handshake auth)
  - `group` (`/api/groups`, `group:join`, `group:leave`, `member:removed`)
  - `message` (`GET /api/groups/:groupId/messages`, `message:send`, `message:new`)
  - `presence` (`typing:start`, `typing:stop`, `typing:update`, `presence:update`)
- Shared infrastructure: `src/app/configs`, `src/app/lib`, `src/app/middlewares`, `src/app/utils`, `src/swaggerOptions.ts`.

## API changes

None. The README documents existing contracts only.

## Database changes

None. The README documents the current MongoDB Prisma schema: `User`, `Group`, `GroupMember`, `Message`; enums `ROLE`, `GroupRole`, `MessageType`; compound unique `GroupMember(groupId, userId)`; unique `User.email` and `Group.inviteCode`.

## Security considerations

- Never print real values from `.env`; document variable names and safe placeholders only.
- State that `.env` is git-ignored and secrets must not be committed.
- Document existing controls: bcrypt hashing, JWT verification, REST `auth()`, Socket.IO handshake auth, group membership checks, Zod validation, Helmet, CORS, request body limits.
- Document known gaps without fixing them: no auth rate limiting, in-memory presence store, `.env.example` mismatch, stale Docker Compose (Postgres) vs MongoDB, no live-database or live-Socket.IO integration tests.
- Preserve the project's server-side identity rule: `userId`/`senderId` come from the verified token, never client payloads.

## Acceptance criteria

- [ ] Root `README.md` exists, is non-empty, and is the only file changed by this task (`git status` shows no other modifications attributable to it).
- [ ] Project overview, tech stack, and architecture match `package.json` and `src/`.
- [ ] Mermaid diagrams are present for system architecture, ER model, and at least one end-to-end flow, and use valid Mermaid syntax.
- [ ] Project structure section reflects the actual `src/`, `prisma/`, and `docs/` layout.
- [ ] Setup section lists prerequisites, install, env configuration, Prisma generate/push, dev/build/start commands matching `package.json` scripts.
- [ ] Environment variable table matches `src/app/configs/index.ts` (including optional vars) and contains no real secrets.
- [ ] Database section matches `prisma/schema/schema.prisma`, including all four models, three enums, relations, and unique constraints.
- [ ] Auth section accurately documents Bearer/cookie REST auth and `socket.handshake.auth.token`, including public register/login allowlist.
- [ ] REST section documents every mounted endpoint exactly: 4 auth, 9 group, 1 message route, with method, path, access, payload, and responses.
- [ ] Socket.IO section documents all client-to-server handlers (`group:join`, `group:leave`, `message:send`, `typing:start`, `typing:stop`), all server-to-client events (`message:new`, `typing:update`, `presence:update`, `member:removed`), rooms, and ack format.
- [ ] Business logic covers group lifecycle, messaging persist-before-broadcast, member removal, typing, and multi-connection presence.
- [ ] Validation/error section documents Zod, `AppError`, Prisma `P2002`/`P2025`/`P2023`, malformed JSON, and response envelope.
- [ ] Testing section reflects actual `src/**/*.test.ts` files and clearly lists missing live-DB/live-Socket.IO coverage.
- [ ] Status and known-issues sections distinguish verified, untested, pending, and broken items using current source plus audit reports.
- [ ] AI agent instructions section is explicit and consistent with `AGENTS.md` and `.expflow/rules/backend.md`.
- [ ] No undocumented endpoint, event, env var, model, or feature is invented.

## Risks and assumptions

- `docs/audit/*` and `.expflow/context/*` are partially stale; source code takes precedence and discrepancies will be noted in the README status/known-issues sections.
- The README is large; section-by-section verification against source is required to avoid drift.
- Mermaid rendering depends on the viewer; diagrams will be kept simple and syntactically conservative.
- Some behavior is untested (group, message, presence use mocked Prisma; no live MongoDB/Socket.IO integration), so the README will label it as implemented but not integration-verified.
- `.env.example` and `docker-compose.yml` are not aligned with the MongoDB runtime; the README will document the correct MongoDB setup and flag the mismatch rather than modify those files.

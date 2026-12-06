# Tasks: Project README Documentation

- [x] T1 - Inventory repository and collect source-of-truth facts
  - Completion: Inspected `src/`, `prisma/`, `package.json`, `.env.example`, Docker files, tests, Swagger, `docs/`, and `.expflow/`; collected routes, events, models, env vars, scripts, and current check/test results.

- [x] T2 - Draft overview, features, tech stack, and architecture sections
  - Completion: README states purpose, implemented features, stack from `package.json`, and includes a system-architecture Mermaid diagram.

- [x] T3 - Document project structure
  - Completion: README tree matches actual `src/app/modules`, `src/app/lib`, `src/app/middlewares`, `src/app/utils`, `prisma/schema`, `docs/`, and root config files.

- [x] T4 - Document installation, environment, and commands
  - Completion: Prerequisites, install, `.env` setup, Prisma generate/db push, and dev/build/start/test/lint/check commands match `package.json`; env table matches `src/app/configs/index.ts` with no secrets.

- [x] T5 - Document database schema and ER diagram
  - Completion: All four models, three enums, relations, and unique constraints from `prisma/schema/schema.prisma` are documented; ER Mermaid diagram is included.

- [x] T6 - Document authentication and authorization
  - Completion: REST Bearer/cookie auth, public register/login allowlist, JWT verification, bcrypt, Socket.IO handshake auth, group-role checks, and the permission matrix are documented from actual middleware.

- [x] T7 - Document all modules and REST endpoints
  - Completion: `account`, `group`, `message`, and `presence` responsibilities are covered; all 14 mounted endpoints (4 auth, 9 group, 1 message) are listed with method, path, access, payload, and responses.

- [x] T8 - Document Socket.IO events and lifecycle
  - Completion: Connection/auth flow, user room, group rooms, all 5 client-to-server handlers, all 4 server-to-client events, broadcast targets, and ack format match the source.

- [x] T9 - Document business logic, validation, and error handling
  - Completion: Group lifecycle, persist-before-broadcast, member removal, typing, presence, Zod validation, `AppError`, Prisma error mapping, response envelopes, and 404 behavior are documented from source.

- [x] T10 - Document testing, security, status, roadmap, and troubleshooting
  - Completion: Actual test files and results (`4 files`, `33 tests passed`), coverage gaps, security controls/gaps, verified/untested/pending/broken status, prioritized roadmap, and troubleshooting are included.

- [x] T11 - Add development and AI agent rules
  - Completion: README rules are consistent with `AGENTS.md` and `.expflow/rules/backend.md` and state what future agents must and must not do.

- [x] T12 - Final verification
  - Completion: Documented paths, commands, env vars, endpoints, Socket.IO events, models, and Mermaid diagrams were cross-checked against source; workflow artifacts updated; `README.md` is the only project documentation file changed by this task.

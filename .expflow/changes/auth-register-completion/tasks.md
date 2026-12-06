# Tasks: Complete Issue 2.1 (`POST /api/auth/register`) & Account Swagger Documentation

- [ ] T1 - Add OpenAPI 3.0 Swagger specification for `POST /api/auth/register` in `src/app/modules/account/account.swagger.ts`
  - Completion: `account.swagger.ts` exports typed OpenAPI path and schema definitions for `POST /api/auth/register` with `security: []`, `{ name, email, password }` requestBody, and `201`/`400`/`409` responses (no `password` field in response schema).
- [ ] T2 - Register account Swagger docs in `src/swaggerOptions.ts`
  - Completion: `src/swaggerOptions.ts` integrates the definitions from `account.swagger.ts` into `definition.paths` (and `definition.components.schemas` if used), and `swaggerJSDoc(swaggerOptions)` includes `/api/auth/register`.
- [ ] T3 - Add automated tests for `POST /api/auth/register` in `src/app/modules/account/account.test.ts`
  - Completion: `npm test` executes `account.test.ts` and passes tests for Zod schema validation, bcrypt password hashing, password exclusion from response, public accessibility (no `Authorization` header), and duplicate email error handling.
- [ ] T4 - Run type-check, lint, and test suite, then update issue status in `docs/milestones/02-authentication-security/issues/01-auth-register.md`
  - Completion: `npm run check`, `npm run lint`, and `npm test` all pass, and `01-auth-register.md` status is updated from `Pending` to `Done` (or `Completed`).

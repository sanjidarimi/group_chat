---
id: groups-create
status: implemented
updated: 2026-12-06
created: 2026-12-06
---

## Feature name

POST /api/groups — create group with creator as ADMIN & Swagger docs

## Problem and objective

Implement Issue 3.1 (`docs/milestones/03-group-role-management/issues/01-groups-create.md`): add a new `group` module under `src/app/modules/group/` following the existing modular architecture (`validation`, `service`, `controller`, `route`, `swagger`, `test`) to allow an authenticated user to create a group with a unique `inviteCode` and automatically become its `ADMIN` member.

## Scope

**In scope:**

- Create `src/app/modules/group/group.validation.ts` with `createGroupSchema` (`{ name }`) and `CreateGroupInput`.
- Create `src/app/modules/group/group.service.ts` with `createGroupInDb(req)`:
  - Derives `userId` via `getAuthenticatedUserId(req)` (server-side JWT identity).
  - Generates a unique `inviteCode` (e.g. `crypto.randomBytes(6).toString('hex')` or `base64url`).
  - Uses `prisma.$transaction` to create the `Group` (`name`, `inviteCode`, `createdBy: userId`) and `GroupMember` (`groupId`, `userId`, `role: 'ADMIN'`).
- Create `src/app/modules/group/group.controller.ts` with `GroupController.createGroup` (`201` via `catchAsync` + `manageResponse`).
- Create `src/app/modules/group/group.route.ts` with `POST /` protected by `auth()` and `RequestValidator(createGroupSchema)`.
- Mount `{ path: '/groups', route: groupRouter }` in `src/routes.ts`.
- Create `src/app/modules/group/group.swagger.ts` documenting `POST /api/groups` (`AuthorizationToken` security, `CreateGroupRequest`, `Group`, `CreateGroupSuccessResponse`) and register it in `src/swaggerOptions.ts`.
- Add `src/app/modules/group/group.test.ts` covering unauthenticated `401`, validation `400`, group + `ADMIN` `GroupMember` transactional creation (`201`), and `inviteCode` presence.

**Out of scope:**

- Joining groups, listing groups, group details, member management, or kicking/promoting members (subsequent Milestone 3 issues).
- Modifying Prisma schemas (`Group` and `GroupMember` already exist with `inviteCode @unique` and `GroupRole` enum `ADMIN | MEMBER`).

## Affected modules

- `group` module (`src/app/modules/group/*`)
- `src/routes.ts` (mount `/groups`)
- `src/swaggerOptions.ts` (register `groupSwaggerPaths` and `groupSwaggerSchemas`)

## API changes

- `POST /api/groups` (protected, requires `Authorization: Bearer <token>`)
- Request body: `{ name: string }` (non-empty)
- Success response (`201`): `{ success: true, message: "Group created successfully", data: { id, name, inviteCode, createdBy, createdAt }, meta: null }`
- Error responses: `400` validation error, `401` unauthenticated.

## Database changes

None. Uses existing `Group` and `GroupMember` models in `prisma/schema/schema.prisma`.

## Security considerations

- Protected by `auth()` both at `/api` router level (`src/routes.ts`) and on `groupRoute`.
- `createdBy` and `GroupMember.userId` are derived strictly from `getAuthenticatedUserId(req)` (never from client payload).
- `Group` and `GroupMember` (`role: 'ADMIN'`) are created inside `prisma.$transaction` so a group can never exist without its `ADMIN` creator.
- Global `auth()` (`src/app/middlewares/auth.ts`) handles JWT authentication; group-level `GroupRole` (`ADMIN` / `MEMBER`) is enforced per-group via `GroupMember`.

## Acceptance criteria

1. `POST /api/groups` exists and rejects unauthenticated requests with `401`.
2. Request body `{ name }` is validated with Zod (`400` on missing/empty name).
3. Creates a `Group` with a unique `inviteCode` and a `GroupMember` linking the creator with `role: 'ADMIN'` in a transaction.
4. Returns `201` with the created group including `inviteCode`.
5. `src/app/modules/group/group.swagger.ts` is registered in `src/swaggerOptions.ts` and `swaggerJSDoc(swaggerOptions)` includes `/api/groups`.
6. `npm run check` and `npm test` pass.

## Risks and assumptions

- Assumes `prisma.$transaction(async (tx) => ...)` is supported in the test mock for `group.test.ts`.

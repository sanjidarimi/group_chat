---
id: groups-join
status: implemented
updated: 2026-12-06
created: 2026-12-06
---

## Feature name

POST /api/groups/join — join group via invite code with SYSTEM message & Swagger docs

## Problem and objective

Implement Issue 3.4 (`docs/milestones/03-group-role-management/issues/04-groups-join.md`): add a protected `POST /api/groups/join` endpoint in `src/app/modules/group/` that validates an `inviteCode`, creates a `GroupMember` record with role `MEMBER` (rejecting if invalid code or already a member), creates a `SYSTEM` `Message` logging the join inside a transaction, and documents the endpoint in `src/app/modules/group/group.swagger.ts`.

## Scope

**In scope:**

- Add `joinGroupSchema` (`{ inviteCode }`) and `JoinGroupInput` in `src/app/modules/group/group.validation.ts`.
- Add `joinGroupInDb(req)` in `src/app/modules/group/group.service.ts`:
  - Derives `userId` via `getAuthenticatedUserId(req)`.
  - Validates `inviteCode` exists (`404` if not found).
  - Checks existing membership (`409` if already a member).
  - Uses `prisma.$transaction` to create `GroupMember` (`role: 'MEMBER'`) and a `SYSTEM` `Message` (`type: 'SYSTEM'`, `senderId: userId`).
  - Returns the joined group.
- Add `GroupController.joinGroup` in `src/app/modules/group/group.controller.ts` (`200` via `manageResponse`).
- Mount `POST /join` protected by `auth()` and `RequestValidator(joinGroupSchema)` in `src/app/modules/group/group.route.ts`.
- Add `JoinGroupRequest`, `JoinGroupSuccessResponse`, and `POST /api/groups/join` in `src/app/modules/group/group.swagger.ts`.
- Skip adding tests per `prompt.md`; verify with `npm run check` and `swaggerJSDoc(swaggerOptions)`.

**Out of scope:**

- Emitting real-time Socket.IO events for the `SYSTEM` message (handled in Milestone 4).
- Writing new test cases (per `prompt.md`).

## Affected modules

- `group` module (`group.validation.ts`, `group.service.ts`, `group.controller.ts`, `group.route.ts`, `group.swagger.ts`)

## API changes

- `POST /api/groups/join` (protected, requires `Authorization: Bearer <token>`)
- Request body: `{ inviteCode: string }`
- Success response (`200`): `{ success: true, message: "Joined group successfully", data: { id, name, inviteCode, createdBy, createdAt }, meta: null }`
- Error responses: `400` validation error, `401` unauthenticated, `404` invalid invite code, `409` already a member.

## Database changes

None. Uses existing `Group`, `GroupMember`, `User`, and `Message` models.

## Security considerations

- Protected by `auth()`; `userId` / `senderId` derived strictly from `getAuthenticatedUserId(req)`.
- `GroupMember` and `SYSTEM` `Message` created atomically inside `prisma.$transaction`.

## Acceptance criteria

1. `POST /api/groups/join` exists and rejects unauthenticated requests (`401`).
2. Invalid `inviteCode` returns `404`; existing member returns `409`.
3. Creates `GroupMember` (`role: 'MEMBER'`) and `SYSTEM` `Message` atomically and returns the joined group.
4. `src/app/modules/group/group.swagger.ts` documents `POST /api/groups/join` with `AuthorizationToken` security.
5. `npm run check` and `swaggerJSDoc(swaggerOptions)` pass.

## Risks and assumptions

- None.

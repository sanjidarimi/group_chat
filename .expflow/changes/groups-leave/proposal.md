---
id: groups-leave
status: implemented
updated: 2026-12-06
created: 2026-12-06
---

## Feature name

POST /api/groups/:groupId/leave — leave group with sole-admin guard, SYSTEM message & Swagger docs

## Problem and objective

Implement Issue 3.7 (`docs/milestones/03-group-role-management/issues/07-groups-leave.md`): add a protected `POST /api/groups/:groupId/leave` endpoint in `src/app/modules/group/` allowing a group member to leave, rejecting the sole `ADMIN` unless they transfer the admin role or delete the group first, removing their `GroupMember` record, creating a `SYSTEM` `Message` logging the leave, and documenting the endpoint in `src/app/modules/group/group.swagger.ts`.

## Scope

**In scope:**

- Add `leaveGroupInDb(req)` in `src/app/modules/group/group.service.ts`:
  - Derives `userId` via `getAuthenticatedUserId(req)`.
  - If the requester is an `ADMIN`, checks for at least one other `ADMIN` in the group; if none exist, throws `400` `AppError`.
  - Uses `prisma.$transaction` to delete the requester's `GroupMember` record and create a `SYSTEM` `Message` (`type: 'SYSTEM'`, `senderId: userId`).
- Add `GroupController.leaveGroup` in `src/app/modules/group/group.controller.ts` (`200` via `manageResponse`).
- Mount `POST /:groupId/leave` in `src/app/modules/group/group.route.ts` with `auth()` and `requireGroupMember()`.
- Add `LeaveGroupSuccessResponse` and `POST /api/groups/{groupId}/leave` in `src/app/modules/group/group.swagger.ts`.
- Skip adding tests per `prompt.md`; verify with `npm run check` and `swaggerJSDoc(swaggerOptions)`.

**Out of scope:**

- Admin role transfer or member kick endpoints (separate Milestone 3 issues).
- Emitting real-time Socket.IO leave events (Milestone 4).
- Writing new test cases (per `prompt.md`).

## Affected modules

- `group` module (`group.service.ts`, `group.controller.ts`, `group.route.ts`, `group.swagger.ts`)
- Reuses `requireGroupMember()` from `src/app/middlewares/group_role.ts`

## API changes

- `POST /api/groups/:groupId/leave` (protected, group members only)
- Success response (`200`): `{ success: true, message: "Left group successfully", data: null, meta: null }`
- Error responses: `400` sole `ADMIN` cannot leave, `401` unauthenticated, `403` non-member.

## Database changes

None. Uses existing `GroupMember`, `User`, and `Message` models.

## Security considerations

- Enforces `auth()` and `requireGroupMember()` so non-members are rejected (`403`).
- `userId` derived strictly from `getAuthenticatedUserId(req)`.
- Prevents leaving a group with zero `ADMIN`s.

## Acceptance criteria

1. `POST /api/groups/:groupId/leave` exists and rejects unauthenticated requests (`401`) and non-members (`403`).
2. Sole `ADMIN` is rejected (`400`) unless another `ADMIN` exists.
3. Deletes the requester's `GroupMember` record and creates a `SYSTEM` `Message` inside `prisma.$transaction`.
4. `src/app/modules/group/group.swagger.ts` documents `POST /api/groups/{groupId}/leave` with `AuthorizationToken` security.
5. `npm run check` and `swaggerJSDoc(swaggerOptions)` pass.

## Risks and assumptions

- None. Reuses existing `requireGroupMember()`, `getAuthenticatedUserId`, and `manageResponse`.

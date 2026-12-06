---
id: groups-get
status: implemented
updated: 2026-12-06
created: 2026-12-06
---

## Feature name

GET /api/groups/:groupId — group details + member list, group-role middleware & Swagger docs

## Problem and objective

Implement Issue 3.3 (`docs/milestones/03-group-role-management/issues/03-groups-get.md`): add a protected `GET /api/groups/:groupId` endpoint in `src/app/modules/group/` that verifies the requester is a member of the group, returns the group details (`id`, `name`, `inviteCode`, `createdBy`, `createdAt`) and member list (`userId`, `role`, `joinedAt`), and documents the endpoint in `src/app/modules/group/group.swagger.ts`. Also introduce a reusable group-role guard middleware (`requireGroupMember(...roles)`) following `src/app/middlewares/auth.ts`.

## Scope

**In scope:**

- Create `src/app/middlewares/group_role.ts` exporting `requireGroupMember(...roles: GroupRole[])` which extracts `userId` via `getAuthenticatedUserId(req)`, reads `req.params.groupId`, verifies `GroupMember` existence (`403` if non-member) and optional `GroupRole` (`403` if insufficient role), and attaches `req.groupMembership` (or lets the service proceed).
- Add `getGroupByIdFromDb(req)` in `src/app/modules/group/group.service.ts` to fetch the group (`404` if not found) and its members (`userId`, `role`, `joinedAt`, plus optional user `name`/`email` if desired or exact `{ userId, role, joinedAt }`).
- Add `GroupController.getGroupById` in `src/app/modules/group/group.controller.ts` returning `200` via `manageResponse`.
- Mount `GET /:groupId` in `src/app/modules/group/group.route.ts` with `auth()` and `requireGroupMember()`.
- Add `GroupMemberItem`, `GroupDetails`, `GetGroupSuccessResponse`, and `GET /api/groups/{groupId}` in `src/app/modules/group/group.swagger.ts`.
- Skip adding tests per user's explicit instruction (`no need any test`); verify with `npm run check` and `swaggerJSDoc(swaggerOptions)`.

**Out of scope:**

- Writing new test files or test cases (per `prompt.md`).
- Group join, leave, role update, or member removal endpoints.

## Affected modules

- `src/app/middlewares/group_role.ts` (new reusable group membership/role middleware)
- `group` module (`group.service.ts`, `group.controller.ts`, `group.route.ts`, `group.swagger.ts`)

## API changes

- `GET /api/groups/:groupId` (protected, requires `Authorization: Bearer <token>`)
- Success response (`200`): `{ success: true, message: "Group details retrieved successfully", data: { id, name, inviteCode, createdBy, createdAt, members: [{ userId, role, joinedAt }] }, meta: null }`
- Error responses: `401` unauthenticated, `403` non-member, `404` group not found.

## Database changes

None. Uses existing `Group` and `GroupMember` models.

## Security considerations

- Protected by `auth()` and `requireGroupMember()` so non-members cannot read group `inviteCode` or member lists (`403`).
- `userId` is derived strictly from `getAuthenticatedUserId(req)`.

## Acceptance criteria

1. `GET /api/groups/:groupId` exists and rejects unauthenticated requests (`401`) and non-members (`403`).
2. Returns group details (`id`, `name`, `inviteCode`, `createdBy`, `createdAt`) and `members` (`userId`, `role`, `joinedAt`).
3. `src/app/modules/group/group.swagger.ts` documents `GET /api/groups/{groupId}` with `AuthorizationToken` security.
4. `npm run check` and `swaggerJSDoc(swaggerOptions)` pass.

## Risks and assumptions

- None. Reuses existing `auth()`, `getAuthenticatedUserId`, and `manageResponse` patterns.

---
id: groups-delete
status: implemented
updated: 2026-12-06
created: 2026-12-06
---

## Feature name

DELETE /api/groups/:groupId — delete group & associated data (admin only) & Swagger docs

## Problem and objective

Implement Issue 3.6 (`docs/milestones/03-group-role-management/issues/06-groups-delete.md`): add a protected `DELETE /api/groups/:groupId` endpoint in `src/app/modules/group/` restricted to the group's `ADMIN` (via `requireGroupMember('ADMIN')`) that atomically deletes associated `Message` and `GroupMember` records and the `Group` record itself, and documents the endpoint in `src/app/modules/group/group.swagger.ts`.

## Scope

**In scope:**

- Add `deleteGroupFromDb(req)` in `src/app/modules/group/group.service.ts` using `prisma.$transaction` to delete `Message` records, `GroupMember` records, and the `Group` record.
- Add `GroupController.deleteGroup` in `src/app/modules/group/group.controller.ts` (`200` via `manageResponse`).
- Mount `DELETE /:groupId` in `src/app/modules/group/group.route.ts` with `auth()` and `requireGroupMember('ADMIN')`.
- Add `DeleteGroupSuccessResponse` and `delete` under `/api/groups/{groupId}` in `src/app/modules/group/group.swagger.ts`.
- Skip adding tests per `prompt.md`; verify with `npm run check` and `swaggerJSDoc(swaggerOptions)`.

**Out of scope:**

- Writing new test cases (per `prompt.md`).
- Emitting Socket.IO group-deleted events.

## Affected modules

- `group` module (`group.service.ts`, `group.controller.ts`, `group.route.ts`, `group.swagger.ts`)
- Reuses `requireGroupMember('ADMIN')` from `src/app/middlewares/group_role.ts`

## API changes

- `DELETE /api/groups/:groupId` (protected, `ADMIN` only)
- Success response (`200`): `{ success: true, message: "Group deleted successfully", data: null, meta: null }`
- Error responses: `401` unauthenticated, `403` non-member or non-admin `MEMBER`.

## Database changes

None. Deletes records from `Message`, `GroupMember`, and `Group` inside a transaction (since `GroupMember` and `Message` do not have `onDelete: Cascade` in `prisma/schema/schema.prisma`).

## Security considerations

- Enforces `auth()` and `requireGroupMember('ADMIN')` so `MEMBER`s and non-members are rejected with `403`.
- Uses `prisma.$transaction` so no orphaned `Message` or `GroupMember` records remain if deletion fails.

## Acceptance criteria

1. `DELETE /api/groups/:groupId` exists and rejects unauthenticated requests (`401`), non-members (`403`), and non-admin `MEMBER`s (`403`).
2. Deletes associated `Message` records, `GroupMember` records, and the `Group` record inside a transaction.
3. Returns `200` confirmation.
4. `src/app/modules/group/group.swagger.ts` documents `DELETE /api/groups/{groupId}` with `AuthorizationToken` security.
5. `npm run check` and `swaggerJSDoc(swaggerOptions)` pass.

## Risks and assumptions

- None. Reuses existing `requireGroupMember('ADMIN')` and `manageResponse`.

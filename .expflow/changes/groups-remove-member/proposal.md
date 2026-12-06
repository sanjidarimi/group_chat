---
id: groups-remove-member
status: implemented
updated: 2026-12-06
created: 2026-12-06
---

## Feature name

DELETE /api/groups/:groupId/members/:userId — remove member (admin only), SYSTEM message & Socket.IO event

## Problem and objective

Implement Issue 3.9 (`docs/milestones/03-group-role-management/issues/09-groups-remove-member.md`): add a protected `DELETE /api/groups/:groupId/members/:userId` endpoint in `src/app/modules/group/` restricted to the group's `ADMIN` (via `requireGroupMember('ADMIN')`) that prevents removing an `ADMIN`, deletes the target's `GroupMember` record and logs a `SYSTEM` `Message` inside a transaction, emits `member:removed` to the group room and removed user via Socket.IO, and documents the endpoint in `src/app/modules/group/group.swagger.ts`.

## Scope

**In scope:**

- Add `removeMemberFromDb(req)` in `src/app/modules/group/group.service.ts`:
  - Derives `requesterId` via `getAuthenticatedUserId(req)`.
  - Verifies target `GroupMember` exists (`404` if not a member) and is not an `ADMIN` (`400` if target is `ADMIN`).
  - Uses `prisma.$transaction` to delete `GroupMember` and create a `SYSTEM` `Message` (`senderId: requesterId`, `type: 'SYSTEM'`).
  - Emits `member:removed` (`{ groupId, userId: targetUserId, message }`) via `io` (when initialized) to both the group room (`groupId`) and the removed user (`targetUserId`).
- Add `GroupController.removeMember` in `src/app/modules/group/group.controller.ts` (`200` via `manageResponse`).
- Mount `DELETE /:groupId/members/:userId` in `src/app/modules/group/group.route.ts` with `auth()` and `requireGroupMember('ADMIN')`.
- Add `RemoveMemberSuccessResponse` and `DELETE /api/groups/{groupId}/members/{userId}` in `src/app/modules/group/group.swagger.ts`.
- Skip adding tests per `prompt.md`; verify with `npm run check` and `swaggerJSDoc(swaggerOptions)`.

**Out of scope:**

- Writing new test cases (per `prompt.md`).
- Socket.IO room join/leave handlers (Milestone 4).

## Affected modules

- `group` module (`group.service.ts`, `group.controller.ts`, `group.route.ts`, `group.swagger.ts`)
- Reuses `requireGroupMember('ADMIN')` (`src/app/middlewares/group_role.ts`) and `io` (`src/app/lib/socket.ts`)

## API changes

- `DELETE /api/groups/:groupId/members/:userId` (protected, `ADMIN` only)
- Success response (`200`): `{ success: true, message: "Member removed successfully", data: null, meta: null }`
- Error responses: `400` cannot remove `ADMIN`, `401` unauthenticated, `403` non-member or non-admin `MEMBER`, `404` target user is not a member of this group.
- Socket.IO event: `member:removed` emitted to `groupId` and `targetUserId` with `{ groupId, userId, message }`.

## Database changes

None. Deletes `GroupMember` and inserts `SYSTEM` `Message` inside `prisma.$transaction`.

## Security considerations

- Enforces `auth()` and `requireGroupMember('ADMIN')`.
- Blocks removing an `ADMIN` (`400`) so a group cannot be left without an admin.
- `requesterId` derived strictly from `getAuthenticatedUserId(req)`.

## Acceptance criteria

1. `DELETE /api/groups/:groupId/members/:userId` exists and rejects unauthenticated requests (`401`), non-members (`403`), and non-admin `MEMBER`s (`403`).
2. Rejects removing an `ADMIN` (`400`) or non-member target (`404`).
3. Deletes target `GroupMember` and creates a `SYSTEM` `Message` inside `prisma.$transaction`.
4. Emits `member:removed` to the group room and removed user when `io` is initialized.
5. `src/app/modules/group/group.swagger.ts` documents `DELETE /api/groups/{groupId}/members/{userId}` with `AuthorizationToken` security.
6. `npm run check` and `swaggerJSDoc(swaggerOptions)` pass.

## Risks and assumptions

- Socket.IO room naming convention (`groupId` and `targetUserId`) is used directly; when Milestone 4 adds room-join handlers, they should join sockets to `groupId` and `userId` (or update the room prefix consistently).

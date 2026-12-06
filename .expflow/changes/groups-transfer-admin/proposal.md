---
id: groups-transfer-admin
status: implemented
updated: 2026-12-06
created: 2026-12-06
---

## Feature name

PATCH /api/groups/:groupId/admin — transfer ADMIN role (admin only) & Swagger docs

## Problem and objective

Implement Issue 3.8 (`docs/milestones/03-group-role-management/issues/08-groups-transfer-admin.md`): add a protected `PATCH /api/groups/:groupId/admin` endpoint in `src/app/modules/group/` restricted to the group's `ADMIN` (via `requireGroupMember('ADMIN')`) that validates `{ userId }`, verifies the target user is a current member of the group, atomically swaps the `ADMIN` role to the target and demotes the requester to `MEMBER`, and documents the endpoint in `src/app/modules/group/group.swagger.ts`.

## Scope

**In scope:**

- Add `transferAdminSchema` (`{ userId }`) and `TransferAdminInput` in `src/app/modules/group/group.validation.ts`.
- Add `transferAdminInDb(req)` in `src/app/modules/group/group.service.ts`:
  - Derives `requesterId` via `getAuthenticatedUserId(req)`.
  - Rejects self-transfer (`targetUserId === requesterId`, `400`).
  - Verifies target `GroupMember` exists in `groupId` (`404` if not a member).
  - Uses `prisma.$transaction` to promote target to `ADMIN` and demote requester to `MEMBER`.
- Add `GroupController.transferAdmin` in `src/app/modules/group/group.controller.ts` (`200` via `manageResponse`).
- Mount `PATCH /:groupId/admin` in `src/app/modules/group/group.route.ts` with `auth()`, `requireGroupMember('ADMIN')`, and `RequestValidator(transferAdminSchema)`.
- Add `TransferAdminRequest`, `TransferAdminSuccessResponse`, and `PATCH /api/groups/{groupId}/admin` in `src/app/modules/group/group.swagger.ts`.
- Skip adding tests per `prompt.md`; verify with `npm run check` and `swaggerJSDoc(swaggerOptions)`.

**Out of scope:**

- Member removal/kick endpoints.
- Writing new test cases (per `prompt.md`).

## Affected modules

- `group` module (`group.validation.ts`, `group.service.ts`, `group.controller.ts`, `group.route.ts`, `group.swagger.ts`)
- Reuses `requireGroupMember('ADMIN')` from `src/app/middlewares/group_role.ts`

## API changes

- `PATCH /api/groups/:groupId/admin` (protected, `ADMIN` only)
- Request body: `{ userId: string }`
- Success response (`200`): `{ success: true, message: "Admin role transferred successfully", data: null, meta: null }`
- Error responses: `400` validation error or self-transfer, `401` unauthenticated, `403` non-member or non-admin `MEMBER`, `404` target user is not a member of this group.

## Database changes

None. Updates `GroupMember.role` inside `prisma.$transaction`.

## Security considerations

- Enforces `auth()` and `requireGroupMember('ADMIN')` so only a current `ADMIN` of the group can transfer ownership.
- `requesterId` derived strictly from `getAuthenticatedUserId(req)`.
- Atomic role swap via `prisma.$transaction` prevents ending up with zero or unintended `ADMIN`s.

## Acceptance criteria

1. `PATCH /api/groups/:groupId/admin` exists and rejects unauthenticated requests (`401`), non-members (`403`), and non-admin `MEMBER`s (`403`).
2. Rejects non-member target (`404`) and self-transfer (`400`).
3. Atomically updates target `GroupMember.role` to `ADMIN` and requester `GroupMember.role` to `MEMBER`.
4. `src/app/modules/group/group.swagger.ts` documents `PATCH /api/groups/{groupId}/admin` with `AuthorizationToken` security.
5. `npm run check` and `swaggerJSDoc(swaggerOptions)` pass.

## Risks and assumptions

- None. Reuses existing `requireGroupMember('ADMIN')`, `getAuthenticatedUserId`, and `manageResponse`.

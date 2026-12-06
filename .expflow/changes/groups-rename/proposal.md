---
id: groups-rename
status: implemented
updated: 2026-12-06
created: 2026-12-06
---

## Feature name

PATCH /api/groups/:groupId — rename group (admin only) & Swagger docs

## Problem and objective

Implement Issue 3.5 (`docs/milestones/03-group-role-management/issues/05-groups-rename.md`): add a protected `PATCH /api/groups/:groupId` endpoint in `src/app/modules/group/` restricted to the group's `ADMIN` (via `requireGroupMember('ADMIN')`) that validates `{ name }`, updates the group's `name`, returns the updated group, and documents the endpoint in `src/app/modules/group/group.swagger.ts`.

## Scope

**In scope:**

- Export `renameGroupSchema` and `RenameGroupInput` in `src/app/modules/group/group.validation.ts`.
- Add `renameGroupInDb(req)` in `src/app/modules/group/group.service.ts` to update `prisma.group.update({ where: { id: groupId }, data: { name } })`.
- Add `GroupController.renameGroup` in `src/app/modules/group/group.controller.ts` (`200` via `manageResponse`).
- Mount `PATCH /:groupId` in `src/app/modules/group/group.route.ts` with `auth()`, `requireGroupMember('ADMIN')`, and `RequestValidator(renameGroupSchema)`.
- Add `RenameGroupRequest`, `RenameGroupSuccessResponse`, and `patch` under `/api/groups/{groupId}` in `src/app/modules/group/group.swagger.ts`.
- Skip adding tests per `prompt.md`; verify with `npm run check` and `swaggerJSDoc(swaggerOptions)`.

**Out of scope:**

- Writing new test cases (per `prompt.md`).
- Group deletion, member removal, or role changes.

## Affected modules

- `group` module (`group.validation.ts`, `group.service.ts`, `group.controller.ts`, `group.route.ts`, `group.swagger.ts`)
- Reuses `requireGroupMember('ADMIN')` from `src/app/middlewares/group_role.ts`

## API changes

- `PATCH /api/groups/:groupId` (protected, `ADMIN` only)
- Request body: `{ name: string }`
- Success response (`200`): `{ success: true, message: "Group renamed successfully", data: { id, name, inviteCode, createdBy, createdAt }, meta: null }`
- Error responses: `400` validation error, `401` unauthenticated, `403` non-member or non-admin `MEMBER`.

## Database changes

None. Updates `Group.name` on the existing `Group` model.

## Security considerations

- Enforces `auth()` and `requireGroupMember('ADMIN')` so `MEMBER`s and non-members are rejected with `403`.

## Acceptance criteria

1. `PATCH /api/groups/:groupId` exists and rejects unauthenticated requests (`401`), non-members (`403`), and non-admin `MEMBER`s (`403`).
2. Validates `{ name }` with Zod and updates `Group.name`.
3. Returns `200` with the updated group.
4. `src/app/modules/group/group.swagger.ts` documents `PATCH /api/groups/{groupId}` with `AuthorizationToken` security.
5. `npm run check` and `swaggerJSDoc(swaggerOptions)` pass.

## Risks and assumptions

- None. Reuses existing `requireGroupMember('ADMIN')`, `RequestValidator`, and `manageResponse`.

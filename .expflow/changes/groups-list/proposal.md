---
id: groups-list
status: implemented
updated: 2026-12-06
created: 2026-12-06
---

## Feature name

GET /api/groups — list authenticated user's groups & Swagger docs

## Problem and objective

Implement Issue 3.2 (`docs/milestones/03-group-role-management/issues/02-groups-list.md`): add a protected `GET /api/groups` endpoint in `src/app/modules/group/` that returns all groups the current authenticated user belongs to (with `id`, `name`, `inviteCode`, and the user's `role` in each group), documented in `src/app/modules/group/group.swagger.ts`.

## Scope

**In scope:**

- Add `listUserGroupsFromDb(req)` in `src/app/modules/group/group.service.ts` deriving `userId` via `getAuthenticatedUserId(req)` and querying `prisma.groupMember.findMany` with `include: { group: true }`.
- Add `GroupController.listGroups` in `src/app/modules/group/group.controller.ts` returning `200` via `manageResponse`.
- Mount `GET /` protected by `auth()` in `src/app/modules/group/group.route.ts`.
- Add `GroupListItem`, `ListGroupsSuccessResponse`, and `GET /api/groups` OpenAPI 3.0 docs in `src/app/modules/group/group.swagger.ts`.
- Add tests in `src/app/modules/group/group.test.ts` covering unauthenticated `401` and returning the user's groups with `role` and `inviteCode`.

**Out of scope:**

- Pagination, search/filtering, or group detail/member listing endpoints.
- Modifying Prisma schemas.

## Affected modules

- `group` module (`group.service.ts`, `group.controller.ts`, `group.route.ts`, `group.swagger.ts`, `group.test.ts`)

## API changes

- `GET /api/groups` (protected, requires `Authorization: Bearer <token>`)
- Success response (`200`): `{ success: true, message: "Groups retrieved successfully", data: [{ id, name, inviteCode, createdBy, createdAt, role, joinedAt }], meta: null }`
- Error response: `401` when unauthenticated.

## Database changes

None. Queries existing `GroupMember` + `Group` models.

## Security considerations

- Protected by `auth()` and scoped strictly to `getAuthenticatedUserId(req)` so users only see groups they belong to.

## Acceptance criteria

1. `GET /api/groups` exists and rejects unauthenticated requests with `401`.
2. Returns only groups where the authenticated user has a `GroupMember` record.
3. Each item includes `id`, `name`, `inviteCode`, and `role`.
4. `src/app/modules/group/group.swagger.ts` documents `GET /api/groups` with `AuthorizationToken` security.
5. `npm run check` and `npm test` pass.

## Risks and assumptions

- None. Reuses existing `auth()`, `getAuthenticatedUserId`, and `manageResponse` patterns.

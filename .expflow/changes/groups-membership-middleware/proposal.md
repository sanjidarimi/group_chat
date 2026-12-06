---
id: groups-membership-middleware
status: implemented
updated: 2026-12-06
created: 2026-12-06
---

## Feature name

Shared Group Membership & Role Enforcement Helper (REST & Socket.IO)

## Problem and objective

Complete Issue 3.10 (`docs/milestones/03-group-role-management/issues/10-groups-membership-middleware.md`): `requireGroupMember(...roles)` is already implemented for REST routes in `src/app/middlewares/group_role.ts`, but Socket.IO group events (`group:join`, `group:leave`, `message:send`, typing, etc.) also need a shared membership & role verification helper that reuses the exact same `GroupMember` check without duplicating logic.

## Scope

**In scope:**

- Refactor `src/app/middlewares/group_role.ts` to extract `verifyGroupMembership(groupId, userId, roles?)` as the single source of truth for `GroupMember` existence (`You are not a member of this group`, `403`) and `GroupRole` enforcement (`403`).
- Keep `requireGroupMember(...roles)` as the Express middleware using `verifyGroupMembership`.
- Add `requireSocketGroupMember(socket, groupId, roles?)` in `src/app/middlewares/group_role.ts` using `getSocketUserId(socket)` + `verifyGroupMembership`.
- Confirm all `:groupId` routes in `src/app/modules/group/group.route.ts` already enforce `requireGroupMember()` or `requireGroupMember('ADMIN')`.
- Skip adding tests per `prompt.md`; verify with `npm run check`.

**Out of scope:**

- Implementing Milestone 4 Socket.IO event handlers (`group:join`, `message:send`, etc.).
- Writing new test cases (per `prompt.md`).

## Affected modules

- `src/app/middlewares/group_role.ts` (shared `verifyGroupMembership`, `requireGroupMember`, `requireSocketGroupMember`)

## API changes

- No REST route or Swagger changes (all `:groupId` routes in `group.route.ts` and `group.swagger.ts` are already protected and documented).

## Database changes

None. Queries existing `GroupMember` model.

## Security considerations

- Single `verifyGroupMembership` helper prevents divergence between REST and Socket.IO membership/role checks.
- Derives `userId` strictly from `getAuthenticatedUserId(req)` (REST) or `getSocketUserId(socket)` (Socket.IO).

## Acceptance criteria

1. `verifyGroupMembership(groupId, userId, roles?)` checks `GroupMember` and throws `403` (`You are not a member of this group`) for non-members and `403` for insufficient `GroupRole`.
2. `requireGroupMember(...roles)` (REST) and `requireSocketGroupMember(socket, groupId, roles?)` (Socket.IO) both delegate to `verifyGroupMembership`.
3. All `:groupId` routes in `src/app/modules/group/group.route.ts` use `requireGroupMember`.
4. `npm run check` passes.

## Risks and assumptions

- None. Milestone 4 Socket.IO handlers will call `requireSocketGroupMember(socket, groupId)` when implemented.

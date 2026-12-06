# Issue 3.5: Implement PATCH /api/groups/:groupId (rename, admin only)

**Status:** Pending  
**Milestone:** 3 - Group & Role Management

## Description

Rename a group. Admin-only operation.

## Acceptance Criteria

- Route `PATCH /api/groups/:groupId` exists and is protected.
- Requester must be the group's `ADMIN`; members and non-members are rejected.
- Request body: `{ name }`.
- Updates the group `name`.
- Returns the updated group.

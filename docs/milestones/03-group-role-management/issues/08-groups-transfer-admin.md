# Issue 3.8: Implement PATCH /api/groups/:groupId/admin (transfer ADMIN, admin only)

**Status:** Pending  
**Milestone:** 3 - Group & Role Management

## Description

Transfer the `ADMIN` role to another group member. Admin-only operation.

## Acceptance Criteria

- Route `PATCH /api/groups/:groupId/admin` exists and is protected.
- Requester must be the group's `ADMIN`.
- Request body: `{ userId }` (target member).
- Target must be a current member of the group.
- Transfers `ADMIN` role to the target; requester becomes `MEMBER` (or role swapped).
- Returns success confirmation.

# Issue 3.9: Implement DELETE /api/groups/:groupId/members/:userId (remove member, admin only)

**Status:** Pending  
**Milestone:** 3 - Group & Role Management

## Description

Remove a member from a group. Admin-only. Creates a `SYSTEM` message and emits `member:removed` to the room and the removed user.

## Acceptance Criteria

- Route `DELETE /api/groups/:groupId/members/:userId` exists and is protected.
- Requester must be the group's `ADMIN`.
- Cannot remove the group's `ADMIN` (must transfer or delete group first).
- Removes the target's `GroupMember` record.
- Creates a `SYSTEM` `Message` logging the removal.
- Emits `member:removed` Socket.io event to the room and to the removed user.
- Returns success confirmation.

# Issue 5.4: Implement system message on member removal

**Status:** Pending  
**Milestone:** 5 - Message History & System Messages

## Description

Automatically create a `SYSTEM` message when a member is removed from a group (admin action), logging the removal event.

## Acceptance Criteria

- When a member is removed (via `DELETE /api/groups/:groupId/members/:userId`), a `Message` with `type: SYSTEM` is created in that group.
- The system message content indicates the user was removed.
- `senderId` references the removed user (or a system marker).
- The system message is persisted before/alongside the `member:removed` Socket.io emission.

# Issue 5.3: Implement system message on user leave

**Status:** Pending  
**Milestone:** 5 - Message History & System Messages

## Description

Automatically create a `SYSTEM` message in the group when a user leaves, logging the leave event.

## Acceptance Criteria

- When a user leaves a group (via `POST /api/groups/:groupId/leave`), a `Message` with `type: SYSTEM` is created in that group.
- The system message content indicates the user left.
- `senderId` references the leaving user (or a system marker).
- The system message is persisted.

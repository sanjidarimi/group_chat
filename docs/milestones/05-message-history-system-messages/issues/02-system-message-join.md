# Issue 5.2: Implement system message on user join

**Status:** Pending  
**Milestone:** 5 - Message History & System Messages

## Description

Automatically create a `SYSTEM` message in the group when a user joins, logging the join event.

## Acceptance Criteria

- When a user joins a group (via `POST /api/groups/join`), a `Message` with `type: SYSTEM` is created in that group.
- The system message content indicates the user joined (e.g., "User joined the group").
- `senderId` references the joining user (or a system marker).
- The system message is persisted before any broadcast (if broadcast occurs).
- Only members can see the message via message history.

# Issue 6.6: Implement presence:update broadcast on first connect / last disconnect

**Status:** Pending  
**Milestone:** 6 - Typing Indicators & Online Presence

## Description

Emit `presence:update` to shared group rooms when a user connects their first socket or closes their last socket.

## Acceptance Criteria

- `presence:update` event (server -> room) with payload `{ userId, isOnline, lastSeen }`.
- Emitted to shared group rooms when a user's connection count goes 0→1 (comes online).
- Emitted to shared group rooms when a user's connection count goes 1→0 (goes offline).
- Only members of the user's shared groups receive the update.

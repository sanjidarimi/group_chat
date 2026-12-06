# Issue 6.3: Implement Socket.io typing:update broadcast to room (except typer)

**Status:** Pending  
**Milestone:** 6 - Typing Indicators & Online Presence

## Description

Broadcast `typing:update` to all room members except the user who is typing.

## Acceptance Criteria

- `typing:update` event (server -> room) with payload `{ groupId, userId, isTyping }`.
- Broadcast to all sockets in the `groupId` room except the typer's socket.
- All room members see typing status for other members.

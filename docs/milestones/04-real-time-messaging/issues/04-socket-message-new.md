# Issue 4.4: Implement Socket.io message:new broadcast to room

**Status:** Pending  
**Milestone:** 4 - Real-Time Messaging & Rooms

## Description

Server emits `message:new` to all members of the `groupId` room after a message is saved. Payload includes the saved message and sender info.

## Acceptance Criteria

- `message:new` event (server -> room) with payload `{ message, sender }`.
- Emitted to all sockets in the `groupId` room.
- `message` includes `id`, `groupId`, `senderId`, `content`, `type`, `createdAt`.
- `sender` includes sender identity (e.g., `id`, `name`).
- Only room members receive the event.

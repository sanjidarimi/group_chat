# Issue 4.3: Implement Socket.io message:send (validate, save, broadcast message:new)

**Status:** Pending  
**Milestone:** 4 - Real-Time Messaging & Rooms

## Description

Client sends `{ groupId, content }`. Server validates membership and length (1–1000 chars), saves the `TEXT` message to the database, then broadcasts `message:new` to the room.

## Acceptance Criteria

- `message:send` event (client -> server) with payload `{ groupId: string, content: string }`.
- Validates membership (sender is an active member of `groupId`).
- Validates content length: 1–1000 characters; empty or >1000 rejected.
- `senderId` extracted from verified JWT, not client payload.
- Saves a `Message` record (`type: TEXT`) to MongoDB via Prisma.
- Broadcasts `message:new` to the `groupId` room.
- Acknowledgement returns `{ success: true, data: { message } }` on success, or `{ success: false, message: "..." }` on failure.

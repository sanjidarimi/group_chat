# Milestone 4: Real-Time Messaging & Rooms

**Status:** Pending  
**Order:** 4

## Description

Room-isolated instant messaging using Socket.io (`groupId` rooms). Messages are persisted to MongoDB via Prisma before being broadcast to room members. Every operation enforces membership and input validation.

## Issues

| #   | Issue                                                                                                           | Status  |
| --- | --------------------------------------------------------------------------------------------------------------- | ------- |
| 4.1 | [Implement Socket.io group:join (verify membership, join room)](./issues/01-socket-group-join.md)               | Pending |
| 4.2 | [Implement Socket.io group:leave (leave room)](./issues/02-socket-group-leave.md)                               | Pending |
| 4.3 | [Implement Socket.io message:send (validate, save, broadcast message:new)](./issues/03-socket-message-send.md)  | Pending |
| 4.4 | [Implement Socket.io message:new broadcast to room](./issues/04-socket-message-new.md)                          | Pending |
| 4.5 | [Implement persist-before-broadcast (Prisma write before emit)](./issues/05-socket-persist-before-broadcast.md) | Pending |
| 4.6 | [Implement input validation (empty/>1000 chars rejected)](./issues/06-socket-input-validation.md)               | Pending |

## Acceptance Criteria (Milestone Complete)

- `group:join` verifies group membership in DB, then joins the socket to the `groupId` room.
- `group:leave` removes the socket from the `groupId` room (DB membership remains intact).
- `message:send` validates membership and message length (1–1000 chars), saves to DB, broadcasts `message:new`.
- `message:new` is delivered to room members with `{ message, sender }`.
- Messages are written to MongoDB via Prisma before `message:new` is emitted.
- Empty messages and messages exceeding 1,000 characters are rejected with an error response/callback.
- Every socket event checks active `GroupMember` status.
- Every client-to-server event acknowledges with `{ success: true, data: {} }` or `{ success: false, message: "..." }`.

## Audit

**Status:** Not started.

The existing codebase has no Socket.io server, no message model, and no real-time messaging. No part of this milestone is implemented.

# Issue 4.1: Implement Socket.io group:join (verify membership, join room)

**Status:** Pending  
**Milestone:** 4 - Real-Time Messaging & Rooms

## Description

Client sends `{ groupId }`. Server verifies group membership in the database, then joins the socket to the `groupId` room.

## Acceptance Criteria

- `group:join` event (client -> server) with payload `{ groupId: string }`.
- Verifies the authenticated user is an active `GroupMember` of `groupId`.
- Non-members receive an acknowledgement `{ success: false, message: "You are not a member of this group" }`.
- On success, socket joins the `groupId` room.
- Acknowledgement returns `{ success: true, data: {} }`.
- `userId` is extracted from the verified JWT (handshake), not from the client payload.

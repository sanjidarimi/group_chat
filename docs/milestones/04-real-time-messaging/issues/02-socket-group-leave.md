# Issue 4.2: Implement Socket.io group:leave (leave room)

**Status:** Pending  
**Milestone:** 4 - Real-Time Messaging & Rooms

## Description

Client sends `{ groupId }`. Server removes the socket from the `groupId` room. DB membership remains intact.

## Acceptance Criteria

- `group:leave` event (client -> server) with payload `{ groupId: string }`.
- Socket leaves the `groupId` room.
- Database `GroupMember` record is NOT deleted (membership remains intact).
- Acknowledgement returns `{ success: true, data: {} }`.

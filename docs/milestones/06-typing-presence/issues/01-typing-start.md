# Issue 6.1: Implement Socket.io typing:start (validate, emit typing:update isTyping:true)

**Status:** Pending  
**Milestone:** 6 - Typing Indicators & Online Presence

## Description

Client sends `{ groupId }`. Server validates membership and emits `typing:update` (`isTyping: true`) to the room.

## Acceptance Criteria

- `typing:start` event (client -> server) with payload `{ groupId: string }`.
- Validates the sender is an active member of `groupId`.
- Non-members receive an error acknowledgement.
- Emits `typing:update` (`{ groupId, userId, isTyping: true }`) to the `groupId` room.
- `userId` extracted from verified JWT.

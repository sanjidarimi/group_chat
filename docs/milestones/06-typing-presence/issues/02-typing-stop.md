# Issue 6.2: Implement Socket.io typing:stop (emit typing:update isTyping:false)

**Status:** Pending  
**Milestone:** 6 - Typing Indicators & Online Presence

## Description

Client sends `{ groupId }`. Server validates membership and emits `typing:update` (`isTyping: false`) to the room.

## Acceptance Criteria

- `typing:stop` event (client -> server) with payload `{ groupId: string }`.
- Validates the sender is an active member of `groupId`.
- Non-members receive an error acknowledgement.
- Emits `typing:update` (`{ groupId, userId, isTyping: false }`) to the `groupId` room.
- `userId` extracted from verified JWT.

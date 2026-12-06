---
id: socket-typing-stop
status: implemented
updated: 2026-12-06
created: 2026-12-06
---

## Feature name

Socket.IO `typing:stop` Event Handler (Membership Check & `typing:update` `isTyping: false`)

## Problem and objective

Implement Issue 6.2 (`docs/milestones/06-typing-presence/issues/02-typing-stop.md`): register the `typing:stop` Socket.IO event handler in `src/app/modules/presence/presence.socket.ts` reusing `handleTypingEvent` to validate `{ groupId }`, verify active `GroupMember` membership via `requireSocketGroupMember`, derive `userId` from the verified JWT handshake, emit `typing:update` (`{ groupId, userId, isTyping: false }`) to the `groupId` room, and send acknowledgement `{ success: true, data: {} }` (or `{ success: false, message }`).

## Scope

**In scope:**

- Register `socket.on('typing:stop', ...)` in `registerPresenceSocketHandlers` (`src/app/modules/presence/presence.socket.ts`) calling `handleTypingEvent(ioServer, socket, payload, false, ack)`.
- Skip adding tests per `prompt.md`; verify with `npm run check`.

**Out of scope:**

- Online/offline presence tracking (subsequent Milestone 6 issues).
- Writing new test cases (per `prompt.md`).

## Affected modules

- `presence` module (`src/app/modules/presence/presence.socket.ts`)

## API changes

- Socket.IO event `typing:stop` (client -> server) with payload `{ groupId: string }` and acknowledgement `{ success: true, data: {} }` or `{ success: false, message: string }`.
- Socket.IO event `typing:update` (server -> `groupId` room) with `{ groupId, userId, isTyping: false }`.

## Database changes

None.

## Security considerations

- Reuses `handleTypingEvent` (`getSocketUserId` + `requireSocketGroupMember`) so non-members are rejected before emitting `typing:update`.

## Acceptance criteria

1. `typing:stop` handler validates `{ groupId }` and verifies active `GroupMember` membership.
2. Non-members receive `{ success: false, message }` and do not trigger `typing:update`.
3. Valid members trigger `typing:update` (`{ groupId, userId, isTyping: false }`) in the `groupId` room.
4. `npm run check` passes.

## Risks and assumptions

- None.

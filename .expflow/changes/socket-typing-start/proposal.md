---
id: socket-typing-start
status: implemented
updated: 2026-12-06
created: 2026-12-06
---

## Feature name

Socket.IO `typing:start` Event Handler (Membership Check & `typing:update`)

## Problem and objective

Implement Issue 6.1 (`docs/milestones/06-typing-presence/issues/01-typing-start.md`): create a modular `presence` module (`src/app/modules/presence/`) and register the `typing:start` Socket.IO event handler that validates `{ groupId }`, verifies active `GroupMember` membership via `requireSocketGroupMember`, derives `userId` from the verified JWT handshake, emits `typing:update` (`{ groupId, userId, isTyping: true }`) to the `groupId` room, and returns `{ success: true, data: {} }` (or `{ success: false, message }` for non-members/invalid payloads).

## Scope

**In scope:**

- Create `src/app/modules/presence/presence.validation.ts` (`typingPayloadSchema` validating `{ groupId }`).
- Create `src/app/modules/presence/presence.socket.ts` (`registerPresenceSocketHandlers(ioServer, socket)`) handling `typing:start`:
  - Validates `{ groupId }` with Zod.
  - Derives `userId` via `getSocketUserId(socket)`.
  - Verifies membership via `requireSocketGroupMember(socket, groupId)`.
  - Emits `ioServer.to(groupId).emit('typing:update', { groupId, userId, isTyping: true })`.
  - Sends acknowledgement `{ success: true, data: {} }` or `{ success: false, message }`.
- Register `registerPresenceSocketHandlers(ioServer, socket)` in `src/app/lib/socket.ts`.
- Skip adding tests per `prompt.md`; verify with `npm run check`.

**Out of scope:**

- `typing:stop` and online/offline presence tracking (subsequent Milestone 6 issues).
- Writing new test cases (per `prompt.md`).

## Affected modules

- `presence` module (`src/app/modules/presence/presence.validation.ts`, `presence.socket.ts`)
- `src/app/lib/socket.ts` (register presence socket handlers)
- Reuses `requireSocketGroupMember` (`src/app/middlewares/group_role.ts`) and `getSocketUserId` (`src/app/modules/account/account.socket.ts`)

## API changes

- Socket.IO event `typing:start` (client -> server) with payload `{ groupId: string }` and acknowledgement `{ success: true, data: {} }` or `{ success: false, message: string }`.
- Socket.IO event `typing:update` (server -> `groupId` room) with `{ groupId, userId, isTyping: true }`.

## Database changes

None. Queries existing `GroupMember` model via `requireSocketGroupMember`.

## Security considerations

- `userId` is derived strictly from `getSocketUserId(socket)` (verified JWT handshake).
- Non-members are rejected by `requireSocketGroupMember(socket, groupId)` before emitting `typing:update`.

## Acceptance criteria

1. `typing:start` handler validates `{ groupId }` and verifies active `GroupMember` membership.
2. Non-members receive `{ success: false, message }` and do not trigger `typing:update`.
3. Valid members trigger `typing:update` (`{ groupId, userId, isTyping: true }`) in the `groupId` room.
4. `npm run check` passes.

## Risks and assumptions

- None.

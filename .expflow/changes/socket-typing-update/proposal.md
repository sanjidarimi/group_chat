---
id: socket-typing-update
status: implemented
updated: 2026-12-06
created: 2026-12-06
---

## Feature name

Socket.IO `typing:update` Broadcast to Room (Except Typer)

## Problem and objective

Implement Issue 6.3 (`docs/milestones/06-typing-presence/issues/03-typing-update.md`): update `handleTypingEvent` in `src/app/modules/presence/presence.socket.ts` so `typing:update` (`{ groupId, userId, isTyping }`) is broadcast using `socket.to(groupId).emit(...)` to all members in the `groupId` room except the typer's socket.

## Scope

**In scope:**

- Update `handleTypingEvent` in `src/app/modules/presence/presence.socket.ts` to use `socket.to(groupId).emit('typing:update', { groupId, userId, isTyping })` instead of `ioServer.to(groupId).emit(...)`.
- Skip adding tests per `prompt.md`; verify with `npm run check`.

**Out of scope:**

- Online/offline presence tracking (subsequent Milestone 6 issues).
- Writing new test cases (per `prompt.md`).

## Affected modules

- `presence` module (`src/app/modules/presence/presence.socket.ts`)

## API changes

- Socket.IO event `typing:update` (`{ groupId, userId, isTyping }`) is now emitted to all sockets in `groupId` except the sender socket.

## Database changes

None.

## Security considerations

- Membership check (`requireSocketGroupMember`) still runs before `socket.to(groupId).emit(...)`.

## Acceptance criteria

1. `typing:update` (`{ groupId, userId, isTyping }`) is broadcast to all sockets in `groupId` except the typer's socket (`socket.to(groupId).emit(...)`).
2. `npm run check` passes.

## Risks and assumptions

- None.

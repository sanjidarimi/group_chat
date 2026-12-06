---
id: presence-update
status: implemented
updated: 2026-12-06
created: 2026-12-06
---

## Feature name

Socket.IO `presence:update` Broadcast on First Connect / Last Disconnect

## Problem and objective

Implement Issue 6.6 (`docs/milestones/06-typing-presence/issues/06-presence-update.md`): emit `presence:update` (`{ userId, isOnline, lastSeen }`) to all shared group rooms when a user's active socket connection count transitions `0 -> 1` (`isFirstConnection`) or `1 -> 0` (`isLastConnection`), ensuring only members of the user's groups receive the update.

## Scope

**In scope:**

- Add `getUserGroupIds(userId)` in `src/app/modules/presence/presence.service.ts` querying `prisma.groupMember.findMany({ where: { userId }, select: { groupId: true } })`.
- Add `broadcastPresenceUpdate(ioServer, userId, isOnline, lastSeen)` in `src/app/modules/presence/presence.socket.ts` emitting `ioServer.to(groupId).emit('presence:update', { userId, isOnline, lastSeen })` to each of the user's group rooms.
- In `registerPresenceSocketHandlers`:
  - On connect: if `isFirstConnection`, update `lastSeen` and broadcast `presence:update` (`isOnline: true`).
  - On `disconnect`: if `isLastConnection`, update `lastSeen` and broadcast `presence:update` (`isOnline: false`).
- Skip adding tests per `prompt.md`; verify with `npm run check`.

**Out of scope:**

- `GET /api/groups/:groupId/presence` REST endpoint (Issue 6.7).
- Writing new test cases (per `prompt.md`).

## Affected modules

- `presence` module (`src/app/modules/presence/presence.service.ts`, `presence.socket.ts`)

## API changes

- Socket.IO event `presence:update` (server -> shared `groupId` rooms) with payload `{ userId: string, isOnline: boolean, lastSeen: Date }`.

## Database changes

None.

## Security considerations

- Emits exclusively to `groupId` rooms where the user has a `GroupMember` record (and only group members can join those rooms via `group:join`).
- Non-blocking error handling logs via `logger.error`.

## Acceptance criteria

1. When a user connects their first socket (`0 -> 1`), `presence:update` (`isOnline: true`) is emitted to their shared group rooms.
2. When a user's last socket disconnects (`1 -> 0`), `presence:update` (`isOnline: false`) is emitted to their shared group rooms.
3. Intermediate connects/disconnects (`1 -> 2`, `2 -> 1`) do not emit `presence:update`.
4. `npm run check` passes.

## Risks and assumptions

- None.

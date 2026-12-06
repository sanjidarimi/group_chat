---
id: presence-connection-tracking
status: implemented
updated: 2026-12-06
created: 2026-12-06
---

## Feature name

Multi-Connection Online Presence Tracking (Active Socket Count per User)

## Problem and objective

Implement Issue 6.4 (`docs/milestones/06-typing-presence/issues/04-presence-connection-tracking.md`): maintain an active socket connection tracker per `userId` in `src/app/modules/presence/presence.service.ts` and hook it into `registerPresenceSocketHandlers` (`src/app/modules/presence/presence.socket.ts`) so a user stays online across multiple tabs/devices until their last socket disconnects.

## Scope

**In scope:**

- Create `src/app/modules/presence/presence.service.ts` maintaining `Map<string, Set<string>>` (`userId` -> active `socket.id` set):
  - `trackSocketConnect(userId, socketId)` -> returns `{ isFirstConnection, count }`
  - `trackSocketDisconnect(userId, socketId)` -> removes `socketId` (deleting empty map entries to avoid leaks) and returns `{ isLastConnection, count }`
  - `isUserOnline(userId)` -> `count > 0`
  - `getConnectionCount(userId)` -> active socket count
  - `getOnlineUserIds()` -> array of online user IDs
- Update `registerPresenceSocketHandlers` in `src/app/modules/presence/presence.socket.ts` to call `trackSocketConnect(userId, socket.id)` on connection and `trackSocketDisconnect(userId, socket.id)` on `disconnect`.
- Skip adding tests per `prompt.md`; verify with `npm run check`.

**Out of scope:**

- `presence:update` broadcasts, `lastSeen` DB persistence, and `GET /api/groups/:groupId/presence` REST endpoint (subsequent Milestone 6 issues).
- Writing new test cases (per `prompt.md`).

## Affected modules

- `presence` module (`src/app/modules/presence/presence.service.ts`, `presence.socket.ts`)

## API changes

- None.

## Database changes

None.

## Security considerations

- `userId` derived strictly from `getSocketUserId(socket)` (verified JWT handshake).
- Tracking by `Set<string>` of `socket.id` prevents double-counting and cleans up empty entries on disconnect.

## Acceptance criteria

1. `PresenceService` tracks active sockets per `userId`.
2. Connecting a socket increments the user's active socket set/count; disconnecting decrements it.
3. `isUserOnline(userId)` returns `true` while connection count > 0 and `false` once all sockets disconnect.
4. `npm run check` passes.

## Risks and assumptions

- In-memory tracking assumes a single Node.js Socket.IO instance (can be swapped for Redis adapter/store later if scaled horizontally).

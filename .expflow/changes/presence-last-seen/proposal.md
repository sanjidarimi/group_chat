---
id: presence-last-seen
status: implemented
updated: 2026-12-06
created: 2026-12-06
---

## Feature name

`User.lastSeen` Update & Offline Detection on Final Disconnect

## Problem and objective

Implement Issue 6.5 (`docs/milestones/06-typing-presence/issues/05-presence-last-seen.md`): update `User.lastSeen` in MongoDB via Prisma on socket connect/activity and on final disconnect (only when `PresenceService.trackSocketDisconnect` reports `isLastConnection === true`, i.e., connection count reaches 0).

## Scope

**In scope:**

- Add `updateUserLastSeen(userId: string, seenAt?: Date)` in `src/app/modules/presence/presence.service.ts` calling `prisma.user.update({ where: { id: userId }, data: { lastSeen: seenAt } })`.
- Update `registerPresenceSocketHandlers` in `src/app/modules/presence/presence.socket.ts`:
  - On socket connect: update `User.lastSeen` (logged on error).
  - On `disconnect`: check `isLastConnection` from `PresenceService.trackSocketDisconnect(userId, socket.id)`; only when `isLastConnection` is `true`, update `User.lastSeen` to `new Date()`.
- Skip adding tests per `prompt.md`; verify with `npm run check`.

**Out of scope:**

- `presence:update` broadcasts and `GET /api/groups/:groupId/presence` REST endpoint (Issues 6.6 & 6.7).
- Modifying Prisma schema (`User.lastSeen` already exists).
- Writing new test cases (per `prompt.md`).

## Affected modules

- `presence` module (`src/app/modules/presence/presence.service.ts`, `presence.socket.ts`)
- Uses `prisma` (`src/app/lib/prisma.ts`) and `logger` (`src/app/lib/logger.ts`)

## API changes

- None.

## Database changes

None. Updates existing `User.lastSeen` field.

## Security considerations

- `userId` derived strictly from `getSocketUserId(socket)`.
- Non-blocking DB update errors are logged via `logger.error` without crashing the socket server.

## Acceptance criteria

1. `User.lastSeen` is updated on socket connect.
2. When a user's final socket disconnects (`isLastConnection === true`), `User.lastSeen` is updated to the current timestamp and `isUserOnline(userId)` is `false`.
3. Disconnecting one of multiple active sockets (`isLastConnection === false`) keeps `isUserOnline(userId)` as `true` and does not trigger offline `lastSeen` update.
4. `npm run check` passes.

## Risks and assumptions

- None.

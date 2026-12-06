# Tasks: Multi-Connection Online Presence Tracking

- [x] T1 - Create `src/app/modules/presence/presence.service.ts`
  - Completion: Exports `PresenceService` with `trackSocketConnect`, `trackSocketDisconnect`, `isUserOnline`, `getConnectionCount`, and `getOnlineUserIds` backed by `Map<string, Set<string>>`.
- [x] T2 - Hook connect/disconnect tracking into `src/app/modules/presence/presence.socket.ts` and verify
  - Completion: `registerPresenceSocketHandlers` tracks `socket.id` for `getSocketUserId(socket)` on connect and removes it on `disconnect`, and `npm run check` passes.

# Tasks: `User.lastSeen` Update & Final Disconnect Offline Detection

- [x] T1 - Add `updateUserLastSeen` in `src/app/modules/presence/presence.service.ts`
  - Completion: Exports `updateUserLastSeen(userId, seenAt?)` updating `prisma.user.update({ where: { id: userId }, data: { lastSeen } })`.
- [x] T2 - Update `registerPresenceSocketHandlers` in `src/app/modules/presence/presence.socket.ts` and verify
  - Completion: Updates `lastSeen` on connect and only on `isLastConnection === true` during `disconnect`; `npm run check` passes.

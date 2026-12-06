# Tasks: Socket.IO `presence:update` Broadcast

- [x] T1 - Add `getUserGroupIds` in `src/app/modules/presence/presence.service.ts`
  - Completion: Queries `prisma.groupMember.findMany({ where: { userId }, select: { groupId: true } })` and returns `string[]`.
- [x] T2 - Broadcast `presence:update` on `isFirstConnection` and `isLastConnection` in `src/app/modules/presence/presence.socket.ts` and verify
  - Completion: Emits `{ userId, isOnline, lastSeen }` to each shared `groupId` room on `0 -> 1` and `1 -> 0`, and `npm run check` passes.

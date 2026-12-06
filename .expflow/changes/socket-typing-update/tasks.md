# Tasks: Socket.IO `typing:update` Broadcast Except Typer

- [x] T1 - Update `handleTypingEvent` in `src/app/modules/presence/presence.socket.ts` to use `socket.to(groupId).emit` and verify
  - Completion: `typing:update` is emitted via `socket.to(groupId).emit('typing:update', { groupId, userId, isTyping })` (excluding the typer's socket) and `npm run check` passes.

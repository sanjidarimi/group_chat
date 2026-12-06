# Tasks: Socket.IO `group:leave` Event Handler

- [x] T1 - Add `group:leave` handler in `src/app/modules/group/group.socket.ts` and verify
  - Completion: `registerGroupSocketHandlers` handles `group:leave` with `groupRoomPayloadSchema`, `socket.leave(groupId)`, no DB mutation, and `{ success: true, data: {} }` acknowledgement; `npm run check` passes.

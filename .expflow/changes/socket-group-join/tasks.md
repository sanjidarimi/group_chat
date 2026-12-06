# Tasks: Socket.IO `group:join` Event Handler

- [x] T1 - Create `registerGroupSocketHandlers` in `src/app/modules/group/group.socket.ts`
  - Completion: Handles `group:join` with Zod validation, `requireSocketGroupMember(socket, groupId)`, `socket.join(groupId)`, and `{ success: true, data: {} }` / `{ success: false, message }` acknowledgements.
- [x] T2 - Register connection handler in `src/app/lib/socket.ts` and verify
  - Completion: `initSocketIO` registers `io.on('connection', ...)` calling `registerGroupSocketHandlers(socket)` (and joining `userId` room), and `npm run check` passes.

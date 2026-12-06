# Tasks: Socket.IO `typing:start` Event Handler

- [x] T1 - Create `src/app/modules/presence/presence.validation.ts` and `presence.socket.ts`
  - Completion: `typingPayloadSchema` validates `{ groupId }`; `registerPresenceSocketHandlers` handles `typing:start`, verifies membership via `requireSocketGroupMember`, emits `typing:update` (`isTyping: true`) to `groupId`, and sends acknowledgement.
- [x] T2 - Register `registerPresenceSocketHandlers` in `src/app/lib/socket.ts` and verify
  - Completion: `initSocketIO` registers `registerPresenceSocketHandlers(ioServer, socket)` on `connection` and `npm run check` passes.

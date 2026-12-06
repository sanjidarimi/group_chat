# Tasks: Socket.IO `message:new` Broadcast Payload

- [x] T1 - Add `emitMessageNew` helper and update `message:new` broadcast in `src/app/modules/message/message.socket.ts`
  - Completion: `message:new` emits `{ message, sender }` to `groupId` room with `message` (`id`, `groupId`, `senderId`, `content`, `type`, `createdAt`) and `sender` (`id`, `name`, `email`), and `npm run check` passes.

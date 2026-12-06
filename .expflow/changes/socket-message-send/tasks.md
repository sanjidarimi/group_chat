# Tasks: Socket.IO `message:send` Event Handler

- [x] T1 - Create `src/app/modules/message/message.validation.ts` and `message.service.ts`
  - Completion: `sendMessagePayloadSchema` validates `groupId` and `content` (1–1000 chars); `MessageService.createTextMessageInDb` persists `TEXT` message via Prisma.
- [x] T2 - Create `src/app/modules/message/message.socket.ts` and register in `src/app/lib/socket.ts`
  - Completion: `message:send` verifies membership, saves message, broadcasts `message:new` to `groupId` room, and sends acknowledgement; `npm run check` passes.

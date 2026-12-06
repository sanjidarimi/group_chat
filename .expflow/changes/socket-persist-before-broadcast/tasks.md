# Tasks: Persist-Before-Broadcast Guarantee

- [x] T1 - Harden error handling and persist-before-broadcast logging in `src/app/modules/message/message.socket.ts`
  - Completion: `MessageService.createTextMessageInDb` is awaited before `emitMessageNew`; DB failures log via `logger.error`, skip `emitMessageNew`, and return safe `{ success: false, message }` ack; `npm run check` passes.

# Tasks: System Message on User Join

- [x] T1 - Add `createSystemMessageInTx` in `src/app/modules/message/message.service.ts`
  - Completion: Exports `createSystemMessageInTx(tx, { groupId, senderId, content })` returning the `SYSTEM` message with `sender` (`id`, `name`, `email`).
- [x] T2 - Update `joinGroupInDb` in `src/app/modules/group/group.service.ts` to persist via `createSystemMessageInTx` and broadcast `message:new`
  - Completion: `joinGroupInDb` creates the `SYSTEM` message inside `prisma.$transaction` and calls `emitMessageNew(io, systemMessage)` after commit when `io` is initialized; `npm run check` passes.

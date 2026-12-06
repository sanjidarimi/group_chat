# Tasks: System Message on Member Removal

- [x] T1 - Update `removeMemberFromDb` in `src/app/modules/group/group.service.ts` to use `createSystemMessageInTx` and emit `message:new`
  - Completion: `removeMemberFromDb` creates the `SYSTEM` message via `MessageService.createSystemMessageInTx` inside `prisma.$transaction`, emits `member:removed` and `emitMessageNew(io, systemMessage)` after commit when `io` is initialized, and `npm run check` passes.

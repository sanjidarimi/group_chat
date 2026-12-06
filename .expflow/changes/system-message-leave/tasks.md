# Tasks: System Message on User Leave

- [x] T1 - Update `leaveGroupInDb` in `src/app/modules/group/group.service.ts` to use `createSystemMessageInTx` and broadcast `message:new`
  - Completion: `leaveGroupInDb` creates the `SYSTEM` message via `MessageService.createSystemMessageInTx` inside `prisma.$transaction`, broadcasts `emitMessageNew(io, systemMessage)` after commit when `io` is initialized, and `npm run check` passes.

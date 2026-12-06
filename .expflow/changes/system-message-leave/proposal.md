---
id: system-message-leave
status: implemented
updated: 2026-12-06
created: 2026-12-06
---

## Feature name

System Message on User Leave (Reuse `createSystemMessageInTx` & Broadcast `message:new`)

## Problem and objective

Complete Issue 5.3 (`docs/milestones/05-message-history-system-messages/issues/03-system-message-leave.md`): `POST /api/groups/:groupId/leave` already creates a `SYSTEM` `Message` inside `prisma.$transaction`; this change updates `leaveGroupInDb` in `src/app/modules/group/group.service.ts` to reuse `MessageService.createSystemMessageInTx` and broadcast `message:new` via `emitMessageNew` after the transaction commits.

## Scope

**In scope:**

- Update `leaveGroupInDb` in `src/app/modules/group/group.service.ts` to use `MessageService.createSystemMessageInTx` inside `prisma.$transaction` and call `if (io) emitMessageNew(io, systemMessage)` after the transaction commits.
- Skip adding tests per `prompt.md`; verify with `npm run check`.

**Out of scope:**

- Writing new test cases (per `prompt.md`).
- Swagger changes (`POST /api/groups/{groupId}/leave` is already documented).

## Affected modules

- `group` module (`src/app/modules/group/group.service.ts`)
- Reuses `MessageService.createSystemMessageInTx` (`src/app/modules/message/message.service.ts`), `emitMessageNew` (`src/app/modules/message/message.socket.ts`), and `io` (`src/app/lib/socket.ts`)

## API changes

- None. `POST /api/groups/:groupId/leave` now also emits `message:new` (`{ message, sender }`) to the `groupId` room after DB persistence.

## Database changes

None.

## Security considerations

- Persists `SYSTEM` message before broadcasting `message:new`.

## Acceptance criteria

1. `POST /api/groups/:groupId/leave` persists a `SYSTEM` `Message` (`type: 'SYSTEM'`, `senderId: userId`) via `MessageService.createSystemMessageInTx` before any broadcast.
2. When `io` is initialized, `emitMessageNew(io, systemMessage)` broadcasts `{ message, sender }` to the `groupId` room after the transaction commits.
3. `npm run check` passes.

## Risks and assumptions

- None.

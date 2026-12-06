---
id: system-message-remove
status: implemented
updated: 2026-12-06
created: 2026-12-06
---

## Feature name

System Message on Member Removal (Reuse `createSystemMessageInTx` & Broadcast)

## Problem and objective

Complete Issue 5.4 (`docs/milestones/05-message-history-system-messages/issues/04-system-message-remove.md`): `removeMemberFromDb` in `src/app/modules/group/group.service.ts` already creates a `SYSTEM` `Message` inside `prisma.$transaction` before emitting `member:removed`; this change updates it to reuse `MessageService.createSystemMessageInTx` and also emit `message:new` via `emitMessageNew` alongside `member:removed` after the transaction commits.

## Scope

**In scope:**

- Update `removeMemberFromDb` in `src/app/modules/group/group.service.ts` to use `MessageService.createSystemMessageInTx` inside `prisma.$transaction` and emit `message:new` alongside `member:removed` when `io` is initialized.
- Skip adding tests per `prompt.md`; verify with `npm run check`.

**Out of scope:**

- Writing new test cases (per `prompt.md`).
- Swagger changes (`DELETE /api/groups/{groupId}/members/{userId}` is already documented).

## Affected modules

- `group` module (`src/app/modules/group/group.service.ts`)
- Reuses `MessageService.createSystemMessageInTx` (`src/app/modules/message/message.service.ts`), `emitMessageNew` (`src/app/modules/message/message.socket.ts`), and `io` (`src/app/lib/socket.ts`)

## API changes

- None. `DELETE /api/groups/:groupId/members/:userId` continues emitting `member:removed` and now also broadcasts `message:new` (`{ message, sender }`) to the `groupId` room after DB persistence.

## Database changes

None.

## Security considerations

- Persists `SYSTEM` message before any Socket.IO emission (`member:removed` / `message:new`).

## Acceptance criteria

1. `DELETE /api/groups/:groupId/members/:userId` persists a `SYSTEM` `Message` via `MessageService.createSystemMessageInTx` before emitting `member:removed` and `message:new`.
2. `npm run check` passes.

## Risks and assumptions

- None.

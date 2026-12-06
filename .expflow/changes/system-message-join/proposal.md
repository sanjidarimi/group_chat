---
id: system-message-join
status: implemented
updated: 2026-12-06
created: 2026-12-06
---

## Feature name

System Message on User Join (Persist & Broadcast `message:new`)

## Problem and objective

Complete Issue 5.2 (`docs/milestones/05-message-history-system-messages/issues/02-system-message-join.md`): `POST /api/groups/join` already persists a `SYSTEM` `Message` inside `prisma.$transaction`, and this change extracts a reusable `createSystemMessageInTx` helper in `src/app/modules/message/message.service.ts` and broadcasts `message:new` via `emitMessageNew` after the transaction commits so connected group members see the join event in real time as well as in `GET /api/groups/:groupId/messages`.

## Scope

**In scope:**

- Add `createSystemMessageInTx(tx, { groupId, senderId, content })` in `src/app/modules/message/message.service.ts` returning the created `SYSTEM` message with `sender: { select: { id, name, email } }`.
- Update `joinGroupInDb` in `src/app/modules/group/group.service.ts` to use `MessageService.createSystemMessageInTx` inside `prisma.$transaction` and emit `message:new` via `if (io) emitMessageNew(io, systemMessage)` after the transaction commits.
- Skip adding tests per `prompt.md`; verify with `npm run check`.

**Out of scope:**

- Writing new test cases (per `prompt.md`).
- Swagger changes (`POST /api/groups/join` and `GET /api/groups/{groupId}/messages` are already documented).

## Affected modules

- `message` module (`src/app/modules/message/message.service.ts`)
- `group` module (`src/app/modules/group/group.service.ts`)
- Reuses `io` (`src/app/lib/socket.ts`) and `emitMessageNew` (`src/app/modules/message/message.socket.ts`)

## API changes

- None. `POST /api/groups/join` now also emits `message:new` (`{ message, sender }`) to the `groupId` room after DB persistence.

## Database changes

None.

## Security considerations

- Persists `SYSTEM` message before broadcasting `message:new`.
- `GET /api/groups/:groupId/messages` is protected by `requireGroupMember()`, ensuring only group members can view join history.

## Acceptance criteria

1. `POST /api/groups/join` persists a `SYSTEM` `Message` (`type: 'SYSTEM'`, `senderId: userId`) before any broadcast.
2. When `io` is initialized, `emitMessageNew(io, systemMessage)` broadcasts `{ message, sender }` to the `groupId` room after the transaction commits.
3. `npm run check` passes.

## Risks and assumptions

- None.

---
id: socket-message-new
status: implemented
updated: 2026-12-06
created: 2026-12-06
---

## Feature name

Socket.IO `message:new` Broadcast Payload (`{ message, sender }`)

## Problem and objective

Complete Issue 4.4 (`docs/milestones/04-real-time-messaging/issues/04-socket-message-new.md`): update the `message:new` Socket.IO room broadcast in `src/app/modules/message/message.socket.ts` so the emitted payload matches `{ message, sender }` where `message` includes `id`, `groupId`, `senderId`, `content`, `type`, `createdAt` and `sender` includes `{ id, name, email }`, and extract a reusable `emitMessageNew` helper.

## Scope

**In scope:**

- Extract `emitMessageNew(ioServer, messageWithSender)` in `src/app/modules/message/message.socket.ts` that splits `{ sender, ...message }` and emits `ioServer.to(message.groupId).emit('message:new', { message, sender })`.
- Update `message:send` in `src/app/modules/message/message.socket.ts` to call `emitMessageNew(ioServer, createdMessage)` and return `{ success: true, data: { message: createdMessage } }` in the acknowledgement.
- Skip adding tests per `prompt.md`; verify with `npm run check`.

**Out of scope:**

- Typing indicators, message history, or message deletion (subsequent Milestone 4 issues).
- Writing new test cases (per `prompt.md`).

## Affected modules

- `message` module (`src/app/modules/message/message.socket.ts`)

## API changes

- Socket.IO event `message:new` (server -> `groupId` room) payload: `{ message: { id, groupId, senderId, content, type, createdAt }, sender: { id, name, email } }`.

## Database changes

None.

## Security considerations

- Emits exclusively to `ioServer.to(groupId)`, where room membership was already enforced by `requireSocketGroupMember` in `group:join`.
- `sender` only exposes public identity fields (`id`, `name`, `email`) — never `password`.

## Acceptance criteria

1. `message:new` emits `{ message, sender }` to all sockets in the `groupId` room.
2. `message` includes `id`, `groupId`, `senderId`, `content`, `type`, `createdAt`.
3. `sender` includes `id` and `name` (plus `email`).
4. `npm run check` passes.

## Risks and assumptions

- None.

---
id: socket-message-send
status: implemented
updated: 2026-12-06
created: 2026-12-06
---

## Feature name

Socket.IO `message:send` Event Handler (Validate, Persist & Broadcast `message:new`)

## Problem and objective

Implement Issue 4.3 (`docs/milestones/04-real-time-messaging/issues/03-socket-message-send.md`): create a modular `message` module (`src/app/modules/message/`) and register the `message:send` Socket.IO event handler that validates `{ groupId, content }` (1–1000 chars), verifies group membership via `requireSocketGroupMember`, derives `senderId` from the verified JWT handshake, saves a `TEXT` `Message` in MongoDB via Prisma, broadcasts `message:new` to the `groupId` room, and acknowledges `{ success: true, data: { message } }` or `{ success: false, message }`.

## Scope

**In scope:**

- Create `src/app/modules/message/message.validation.ts` (`sendMessagePayloadSchema` validating `groupId` and `content` 1–1000 chars).
- Create `src/app/modules/message/message.service.ts` (`createTextMessageInDb` saving `Message` with `type: 'TEXT'` and `sender` info).
- Create `src/app/modules/message/message.socket.ts` (`registerMessageSocketHandlers(io, socket)` handling `message:send`, verifying membership with `requireSocketGroupMember`, broadcasting `io.to(groupId).emit('message:new', { message })`, and acknowledging).
- Register `registerMessageSocketHandlers(io, socket)` in `src/app/lib/socket.ts`.
- Skip adding tests per `prompt.md`; verify with `npm run check`.

**Out of scope:**

- REST message history/edit/delete endpoints (separate issues).
- Writing new test cases (per `prompt.md`).

## Affected modules

- `message` module (`src/app/modules/message/message.validation.ts`, `message.service.ts`, `message.socket.ts`)
- `src/app/lib/socket.ts` (register message socket handlers)
- Reuses `requireSocketGroupMember` (`src/app/middlewares/group_role.ts`) and `getSocketUserId` (`src/app/modules/account/account.socket.ts`)

## API changes

- Socket.IO event `message:send` (client -> server) with payload `{ groupId: string, content: string }` and acknowledgement `{ success: true, data: { message } }` or `{ success: false, message: string }`.
- Socket.IO event `message:new` (server -> `groupId` room) with `{ message }`.

## Database changes

None. Inserts `Message` (`type: 'TEXT'`) using existing Prisma schema.

## Security considerations

- `senderId` is derived strictly from `getSocketUserId(socket)` (verified JWT handshake), never from client payload.
- `requireSocketGroupMember(socket, groupId)` blocks non-members from sending messages to a group.
- Content length enforced (1–1000 characters after trim).

## Acceptance criteria

1. `message:send` handler validates `{ groupId, content }` (1–1000 chars).
2. Verifies active `GroupMember` via `requireSocketGroupMember` and derives `senderId` from verified JWT.
3. Saves `Message` (`type: 'TEXT'`) via Prisma and broadcasts `message:new` to `groupId` room.
4. Acknowledgement returns `{ success: true, data: { message } }` or `{ success: false, message }`.
5. `npm run check` passes.

## Risks and assumptions

- None.

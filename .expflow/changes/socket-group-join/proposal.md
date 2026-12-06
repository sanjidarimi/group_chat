---
id: socket-group-join
status: implemented
updated: 2026-12-06
created: 2026-12-06
---

## Feature name

Socket.IO `group:join` Event Handler (Membership Verification & Room Join)

## Problem and objective

Implement Issue 4.1 (`docs/milestones/04-real-time-messaging/issues/01-socket-group-join.md`): register a Socket.IO `group:join` event handler in `src/app/modules/group/group.socket.ts` that validates `{ groupId }`, verifies the authenticated user's `GroupMember` status via `requireSocketGroupMember(socket, groupId)`, joins the socket to the `groupId` room, and returns `{ success: true, data: {} }` (or `{ success: false, message }` for non-members/invalid payloads) via the Socket.IO acknowledgement callback.

## Scope

**In scope:**

- Create `src/app/modules/group/group.socket.ts` exporting `registerGroupSocketHandlers(socket: Socket)`:
  - Validates `{ groupId }` with Zod.
  - Verifies active `GroupMember` via `requireSocketGroupMember(socket, groupId)` (deriving `userId` strictly from `socket.data.user`).
  - Joins `socket.join(groupId)` on success and acknowledges `{ success: true, data: {} }`.
  - Acknowledges `{ success: false, message: "You are not a member of this group" }` (or validation error message) on failure.
- Register `io.on('connection', (socket) => { ... })` in `src/app/lib/socket.ts` to join the user's personal room (`getSocketUserId(socket)`) and attach `registerGroupSocketHandlers(socket)`.
- Skip adding tests per `prompt.md`; verify with `npm run check`.

**Out of scope:**

- `group:leave`, `message:send`, typing indicators (subsequent Milestone 4 issues).
- REST Swagger path changes (Socket.IO event, not a REST endpoint).
- Writing new test cases (per `prompt.md`).

## Affected modules

- `group` module (`src/app/modules/group/group.socket.ts`)
- `src/app/lib/socket.ts` (register `connection` handler)
- Reuses `requireSocketGroupMember` (`src/app/middlewares/group_role.ts`) and `getSocketUserId` (`src/app/modules/account/account.socket.ts`)

## API changes

- Socket.IO event `group:join` (client -> server) with payload `{ groupId: string }` and acknowledgement `{ success: true, data: {} }` or `{ success: false, message: string }`.

## Database changes

None. Queries existing `GroupMember` model via `requireSocketGroupMember`.

## Security considerations

- `userId` is derived strictly from `socket.data.user` (verified JWT handshake), never from client payload.
- Non-members are rejected before `socket.join(groupId)` is called.

## Acceptance criteria

1. `group:join` handler is registered for connected sockets in `initSocketIO`.
2. Payload `{ groupId }` is validated and `requireSocketGroupMember(socket, groupId)` verifies active membership.
3. Non-members receive acknowledgement `{ success: false, message: "You are not a member of this group" }` and do not join the room.
4. Valid members join the `groupId` room and receive `{ success: true, data: {} }`.
5. `npm run check` passes.

## Risks and assumptions

- None. Reuses existing `socketAuthMiddleware`, `getSocketUserId`, and `requireSocketGroupMember`.

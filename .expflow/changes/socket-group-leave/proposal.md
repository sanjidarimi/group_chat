---
id: socket-group-leave
status: implemented
updated: 2026-12-06
created: 2026-12-06
---

## Feature name

Socket.IO `group:leave` Event Handler (Leave Room, Keep DB Membership)

## Problem and objective

Implement Issue 4.2 (`docs/milestones/04-real-time-messaging/issues/02-socket-group-leave.md`): add a `group:leave` Socket.IO event handler in `src/app/modules/group/group.socket.ts` that validates `{ groupId }`, removes the socket from the `groupId` room (`socket.leave(groupId)`) without deleting the database `GroupMember` record, and returns `{ success: true, data: {} }` via the acknowledgement callback.

## Scope

**In scope:**

- Add `socket.on('group:leave', ...)` inside `registerGroupSocketHandlers` in `src/app/modules/group/group.socket.ts`.
- Reuse `groupRoomPayloadSchema` and `sendAck` to validate `{ groupId }`, call `await socket.leave(groupId)`, and return `{ success: true, data: {} }` (or `{ success: false, message }` on invalid payload/error).
- Skip adding tests per `prompt.md`; verify with `npm run check`.

**Out of scope:**

- Modifying or deleting `GroupMember` records in Prisma.
- REST Swagger path changes (Socket.IO event, not a REST endpoint).
- Writing new test cases (per `prompt.md`).

## Affected modules

- `group` module (`src/app/modules/group/group.socket.ts`)

## API changes

- Socket.IO event `group:leave` (client -> server) with payload `{ groupId: string }` and acknowledgement `{ success: true, data: {} }` or `{ success: false, message: string }`.

## Database changes

None. Database `GroupMember` record remains intact.

## Security considerations

- Socket is already authenticated via `socketAuthMiddleware` on connection.
- Payload validated with `groupRoomPayloadSchema`.

## Acceptance criteria

1. `group:leave` handler is registered in `registerGroupSocketHandlers`.
2. Socket leaves the `groupId` room via `socket.leave(groupId)`.
3. Database `GroupMember` record is NOT deleted.
4. Acknowledgement returns `{ success: true, data: {} }`.
5. `npm run check` passes.

## Risks and assumptions

- None. Reuses `groupRoomPayloadSchema` and `sendAck` in `src/app/modules/group/group.socket.ts`.

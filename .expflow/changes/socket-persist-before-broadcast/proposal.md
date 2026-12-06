---
id: socket-persist-before-broadcast
status: implemented
updated: 2026-12-06
created: 2026-12-06
---

## Feature name

Persist-Before-Broadcast Guarantee for `message:send`

## Problem and objective

Complete Issue 4.5 (`docs/milestones/04-real-time-messaging/issues/05-socket-persist-before-broadcast.md`): ensure messages are persisted to MongoDB via Prisma before `message:new` is broadcast to the room, and if the database write fails, `message:new` is not emitted, the error is logged, and an error acknowledgement is returned without leaking raw database internals.

## Scope

**In scope:**

- Confirm and document the persist-before-broadcast order in `src/app/modules/message/message.socket.ts` (`await MessageService.createTextMessageInDb(...)` strictly precedes `emitMessageNew(...)`).
- Log unexpected persistence failures via `logger.error` (`src/app/lib/logger.ts`) and return `{ success: false, message }` without emitting `message:new` (returning `err.message` for `AppError` or a safe generic message for raw DB errors).
- Skip adding tests per `prompt.md`; verify with `npm run check`.

**Out of scope:**

- Message history REST endpoint (separate issue).
- Writing new test cases (per `prompt.md`).

## Affected modules

- `message` module (`src/app/modules/message/message.socket.ts`)
- Uses `logger` (`src/app/lib/logger.ts`) and `AppError` (`src/app/utils/app_error.ts`)

## API changes

- None. Existing `message:send` / `message:new` contracts remain unchanged.

## Database changes

None.

## Security considerations

- Raw Prisma/MongoDB error messages are logged server-side and not leaked to the Socket.IO client acknowledgement.

## Acceptance criteria

1. `MessageService.createTextMessageInDb` is awaited before `emitMessageNew` is called.
2. If the database write fails, `message:new` is not emitted, the error is logged, and `{ success: false, message }` is acknowledged.
3. `npm run check` passes.

## Risks and assumptions

- None.

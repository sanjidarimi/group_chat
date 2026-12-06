---
id: socket-input-validation
status: implemented
updated: 2026-12-06
created: 2026-12-06
---

## Feature name

Shared Message Input Validation (1–1000 chars across REST & Socket.IO)

## Problem and objective

Complete Issue 4.6 (`docs/milestones/04-real-time-messaging/issues/06-socket-input-validation.md`): ensure empty messages and messages exceeding 1,000 characters are rejected with `{ success: false, message }` on `message:send`, and export a shared `messageContentSchema` and `createMessageSchema` in `src/app/modules/message/message.validation.ts` so REST and Socket.IO message creation share identical validation rules.

## Scope

**In scope:**

- Refactor `src/app/modules/message/message.validation.ts` to export:
  - `messageContentSchema` (`z.string().trim().min(1, 'Message content cannot be empty').max(1000, 'Message content must not exceed 1000 characters')`)
  - `createMessageSchema` (`z.object({ content: messageContentSchema })`) + `CreateMessageInput` for REST endpoints
  - `sendMessagePayloadSchema` (`z.object({ groupId, content: messageContentSchema })`) + `SendMessagePayload` for Socket.IO `message:send`
- Skip adding tests per `prompt.md`; verify with `npm run check`.

**Out of scope:**

- Adding REST message endpoints (covered in Milestone 5).
- Writing new test cases (per `prompt.md`).

## Affected modules

- `message` module (`src/app/modules/message/message.validation.ts`)

## API changes

- None. `message:send` continues returning `{ success: false, message: "..." }` for empty or >1000 char `content`.

## Database changes

None.

## Security considerations

- Enforces trimmed length bounds (1–1000 chars) via a single shared Zod schema across Socket.IO and REST.

## Acceptance criteria

1. `message:send` rejects empty/whitespace-only `content` and `content` > 1,000 characters with `{ success: false, message: "..." }`.
2. `message.validation.ts` exports shared `messageContentSchema` and `createMessageSchema` for consistent REST and Socket.IO validation.
3. `npm run check` passes.

## Risks and assumptions

- None.

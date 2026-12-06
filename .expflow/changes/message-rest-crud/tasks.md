# Tasks: Message REST CRUD (create, read, update, delete) with Swagger docs

- [x] T1 - Add validation schemas for update in `message.validation.ts`
  - Completion: `updateMessageSchema` (content only) and its inferred type are exported.
  - Completion note: exported `updateMessageSchema` (alias of `createMessageSchema`) and `UpdateMessageInput`.

- [x] T2 - Add service methods in `message.service.ts`
  - Completion: `createMessageFromRequest`, `updateMessageInDb`, and `deleteMessageFromDb`
    exist; they enforce group match, sender/ADMIN rules, TEXT-only edits, and throw
    `AppError` with 400/403/404 as specified.
  - Completion note: added methods plus `findMutableMessage` helper; sender identity from `getAuthenticatedUserId`.

- [x] T3 - Add socket emit helpers in `message.socket.ts`
  - Completion: `emitMessageUpdated` and `emitMessageDeleted` broadcast
    `message:updated` and `message:deleted` to the group room.
  - Completion note: added both helpers alongside `emitMessageNew`.

- [x] T4 - Add controller handlers in `message.controller.ts`
  - Completion: `createMessage`, `updateMessage`, and `deleteMessage` call the service
    and return 201/200 via `manageResponse`.
  - Completion note: added handlers; REST create/update/delete emit `message:new`/`message:updated`/`message:deleted` when Socket.IO is initialized.

- [x] T5 - Register routes in `group.route.ts`
  - Completion: POST, PATCH, DELETE message routes are wired with `auth()`,
    `requireGroupMember()`, and `RequestValidator`, and GET remains unchanged.
  - Completion note: added POST/PATCH/DELETE message routes under `/api/groups/:groupId/messages`; GET untouched.

- [x] T6 - Add Swagger schemas and paths in `message.swagger.ts`
  - Completion: create/update request schemas and success responses exist; POST,
    GET, PATCH, DELETE entries appear under the message paths with correct
    parameters, bodies, and error responses.
  - Completion note: added create/update request schemas, success responses, POST on the collection path, and PATCH/DELETE on `{messageId}`.

- [x] T7 - Extend `message.test.ts`
  - Completion: tests cover POST/GET/PATCH/DELETE happy paths plus 400/403/404
    cases, and all message tests pass.
  - Completion note: added REST CRUD tests and socket broadcast assertions; full suite passes (40 tests).

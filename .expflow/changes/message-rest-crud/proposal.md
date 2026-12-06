---
id: message-rest-crud
status: implemented
created: 2026-12-06
updated: 2026-12-06
---

# Feature name

Message REST CRUD (create, read, update, delete) with Swagger docs

## Problem and objective

The `message` module currently exposes only `GET /api/groups/:groupId/messages`
(history). Sending is only possible through the `message:send` Socket.IO event.
There is no REST way to create, edit, or delete a message, and the Swagger docs
do not describe those operations.

Objective: add REST endpoints for create, update, and delete (reusing the
existing GET) under the existing nested group route, with validation, membership
and ownership checks, and matching Swagger documentation.

## Scope

In scope:
- `POST /api/groups/:groupId/messages` — create a TEXT message as the
  authenticated user and broadcast `message:new`.
- `PATCH /api/groups/:groupId/messages/:messageId` — edit a TEXT message; only
  its sender may edit it; broadcast `message:updated`.
- `DELETE /api/groups/:groupId/messages/:messageId` — delete a TEXT message;
  only its sender or a group ADMIN may delete it; broadcast `message:deleted`.
- Keep the existing `GET /api/groups/:groupId/messages` unchanged.
- Add Swagger paths/schemas in `message.swagger.ts`.
- Extend `message.test.ts` coverage for the new endpoints.

Out of scope:
- Adding an `updatedAt` field or any Prisma schema/migration change.
- Editing or deleting SYSTEM messages (immutable).
- Pagination, search, reactions, attachments, or read receipts.
- Changing the existing Socket.IO `message:send` contract.
- Per-message REST routes detached from a group (routes stay nested).

## Affected modules

- `src/app/modules/message/` — controller, service, validation, swagger, tests,
  socket emit helpers.
- `src/app/modules/group/group.route.ts` — registers the new message routes
  (existing GET message route already lives here).
- `src/swaggerOptions.ts` — no structural change; it already aggregates
  `messageSwaggerPaths` and `messageSwaggerSchemas`, which will gain entries.

## API changes

All endpoints require `Authorization` and group membership (`requireGroupMember`).

| Method | Path | Purpose | Body | Success |
| --- | --- | --- | --- | --- |
| POST | `/api/groups/{groupId}/messages` | Create TEXT message | `{ content }` | 201 + message |
| GET | `/api/groups/{groupId}/messages` | Paginated history (existing) | — | 200 |
| PATCH | `/api/groups/{groupId}/messages/{messageId}` | Edit own TEXT message | `{ content }` | 200 + message |
| DELETE | `/api/groups/{groupId}/messages/{messageId}` | Delete own message or ADMIN delete | — | 200 + `data: null` |

Rules:
- `senderId` is always derived from `getAuthenticatedUserId(req)`; never from body.
- `content` uses the existing `createMessageSchema` (trim, 1–1000 chars).
- `messageId` must belong to `groupId`; otherwise `404`.
- Update requires `senderId === requesterId`; otherwise `403`.
- Delete requires `senderId === requesterId` or requester role `ADMIN`;
  otherwise `403`.
- SYSTEM messages cannot be updated or deleted (`400`).

New Socket.IO events emitted from REST handlers (same room/pattern as
`emitMessageNew`): `message:updated`, `message:deleted`.

## Database changes

None. The `Message` model already has the required fields. `updatedAt` is not
added; edits do not record a modified timestamp (documented as an assumption).

## Security considerations

- Global `auth()` in `src/routes.ts` plus `requireGroupMember()` per route.
- Server-side identity via `getAuthenticatedUserId(req)`; no client `senderId`.
- Ownership/role checks enforced in the service, not only in the controller.
- Cross-group access prevented by matching `message.groupId` with `:groupId`.
- SYSTEM messages are immutable via the API.
- No secrets or new environment variables introduced.

## Acceptance criteria

- [ ] `POST /api/groups/:groupId/messages` with valid `content` returns 201 and a
      persisted message whose `senderId` equals the authenticated user.
- [ ] POST rejects non-members with 403 and empty/>1000-char content with 400.
- [ ] POST broadcasts `message:new` to the group room.
- [ ] `GET /api/groups/:groupId/messages` behaves exactly as before.
- [ ] `PATCH .../:messageId` updates content for the sender and returns 200.
- [ ] PATCH returns 403 when the requester is not the sender, 404 for a message
      outside the group, and 400 for a SYSTEM message.
- [ ] PATCH broadcasts `message:updated` to the group room.
- [ ] `DELETE .../:messageId` deletes for the sender and for a group ADMIN, and
      returns 200 with `data: null`.
- [ ] DELETE returns 403 for a non-sender MEMBER and 404 for a missing message.
- [ ] DELETE broadcasts `message:deleted` to the group room.
- [ ] Swagger at `/docs` shows POST, GET, PATCH, DELETE for messages with request
      bodies, parameters, and success/error responses.
- [ ] New endpoint tests pass and existing message tests remain green.

## Risks and assumptions

- Assumption: REST create should mirror the Socket.IO behavior by broadcasting
  `message:new`, so clients relying on sockets see REST-created messages.
- Assumption: ADMIN may delete any message; MEMBER may delete only their own.
- Assumption: edits need no `updatedAt`; if audit timestamps are required, a
  schema migration and follow-up proposal are needed.
- Risk: adding socket events (`message:updated`, `message:deleted`) requires
  client support; unknown events are ignored by existing clients.
- Risk: Swagger is a hand-maintained object; entries must stay in sync with the
  routes (verify in `/verify`).

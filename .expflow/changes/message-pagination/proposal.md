---
id: message-pagination
status: implemented
updated: 2026-12-06
created: 2026-12-06
---

## Feature name

GET /api/groups/:groupId/messages — cursor-based message history & Swagger docs

## Problem and objective

Implement Issue 5.1 (`docs/milestones/05-message-history-system-messages/issues/01-message-pagination.md`): add a protected `GET /api/groups/:groupId/messages` endpoint supporting cursor-based pagination (`cursor` optional message ID, `limit` optional defaulting to `20`), restricted to active group members (`requireGroupMember()`), returning `{ messages, nextCursor, hasMore }`, and documented in `src/app/modules/message/message.swagger.ts`.

## Scope

**In scope:**

- Add `getGroupMessagesQuerySchema` (`cursor` optional trimmed string, `limit` optional positive int defaulting to `20`, max `100`) in `src/app/modules/message/message.validation.ts`.
- Add `getGroupMessagesFromDb(req)` in `src/app/modules/message/message.service.ts` querying `prisma.message.findMany` with `take: limit + 1`, `cursor: { id: cursor }` + `skip: 1` when `cursor` is provided, ordered newest-first (`createdAt: 'desc', id: 'desc'`), including `sender: { select: { id, name, email } }`, and returning `{ messages, nextCursor, hasMore }`.
- Create `src/app/modules/message/message.controller.ts` with `MessageController.getGroupMessages` (`200` via `manageResponse`).
- Mount `GET /:groupId/messages` in `src/app/modules/group/group.route.ts` with `auth()` and `requireGroupMember()`.
- Create `src/app/modules/message/message.swagger.ts` documenting `GET /api/groups/{groupId}/messages` and register it in `src/swaggerOptions.ts`.
- Skip adding tests per `prompt.md`; verify with `npm run check` and `swaggerJSDoc(swaggerOptions)`.

**Out of scope:**

- Writing new test cases (per `prompt.md`).
- System message emission or REST message creation endpoints.

## Affected modules

- `message` module (`message.validation.ts`, `message.service.ts`, `message.controller.ts`, `message.swagger.ts`)
- `group` module (`group.route.ts` mounts `GET /:groupId/messages`)
- `src/swaggerOptions.ts` (registers `messageSwaggerPaths` and `messageSwaggerSchemas`)

## API changes

- `GET /api/groups/:groupId/messages?cursor=<messageId>&limit=20` (protected, group members only)
- Success response (`200`): `{ success: true, message: "Messages retrieved successfully", data: { messages: [...], nextCursor: string | null, hasMore: boolean }, meta: null }`
- Error responses: `400` invalid query params, `401` unauthenticated, `403` non-member.

## Database changes

None. Queries existing `Message` model.

## Security considerations

- Enforces `auth()` and `requireGroupMember()` so non-members cannot read group message history (`403`).
- `sender` selection excludes `password`.

## Acceptance criteria

1. `GET /api/groups/:groupId/messages` exists and rejects unauthenticated requests (`401`) and non-members (`403`).
2. Supports optional `cursor` and `limit` (default `20`), returning messages ordered consistently newest-first with `nextCursor` and `hasMore`.
3. `src/app/modules/message/message.swagger.ts` is registered in `src/swaggerOptions.ts` and `swaggerJSDoc(swaggerOptions)` includes `/api/groups/{groupId}/messages`.
4. `npm run check` passes.

## Risks and assumptions

- None. Reuses `auth()`, `requireGroupMember()`, and `manageResponse`.

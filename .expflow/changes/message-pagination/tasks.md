# Tasks: GET /api/groups/:groupId/messages — cursor-based pagination

- [x] T1 - Add `getGroupMessagesQuerySchema` in `src/app/modules/message/message.validation.ts`
  - Completion: Validates optional `cursor` and optional `limit` (coerced int 1–100, default 20).
- [x] T2 - Add `getGroupMessagesFromDb` in `src/app/modules/message/message.service.ts`
  - Completion: Queries `prisma.message.findMany` with `take: limit + 1` and optional `cursor` + `skip: 1`, returning `{ messages, nextCursor, hasMore }`.
- [x] T3 - Create `src/app/modules/message/message.controller.ts` and mount `GET /:groupId/messages` in `group.route.ts`
  - Completion: `GET /api/groups/:groupId/messages` is protected by `auth()` and `requireGroupMember()` and returns `200` via `manageResponse`.
- [x] T4 - Create `src/app/modules/message/message.swagger.ts`, register in `src/swaggerOptions.ts`, and verify
  - Completion: `npm run check` passes and `swaggerJSDoc(swaggerOptions)` includes `/api/groups/{groupId}/messages`.

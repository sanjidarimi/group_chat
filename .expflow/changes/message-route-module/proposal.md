---
id: message-route-module
status: implemented
created: 2026-12-06
updated: 2026-12-06
---

# Feature name

Message route module ownership, realtime send confirmation, and lint/build cleanup

## Problem and objective

The message CRUD endpoints were added, but their routes live in
`group.route.ts` instead of a `message.route.ts` file like the `account` and
`group` modules. The repo lint is also not clean (two Prettier errors in the
`account` module). The message-send REST path should remain realtime so new
messages reach group clients immediately.

Objective: move all message routes into `src/app/modules/message/message.route.ts`,
register that router like other modules, keep REST message creation broadcasting
`message:new` in realtime, and leave `tsc`, ESLint, and tests green.

## Scope

In scope:
- Create `src/app/modules/message/message.route.ts` containing all message
  routes (POST, GET, PATCH, DELETE) with `auth()`, `requireGroupMember()`, and
  `RequestValidator`.
- Remove message routes and message imports from `group.route.ts`.
- Register the message router in `src/routes.ts` under `/groups` so existing
  URLs stay unchanged: `/api/groups/:groupId/messages[/:messageId]`.
- Confirm and preserve realtime send: REST POST persists first, then emits
  `message:new` to the group room; Socket.IO `message:send` keeps the same
  behavior and payload.
- Fix the two existing Prettier lint errors:
  `account.service.ts` (`password, role` spacing) and
  `account.swagger.ts` (`role` property formatting) — formatting only.
- Keep existing message REST tests passing and add coverage that the routes
  still resolve after the move.

Out of scope:
- Behavior changes to message create/update/delete, validation, ownership, or
  ADMIN rules.
- New Socket.IO events or payload changes.
- Database/schema changes or new dependencies.
- Refactoring `group` or `account` logic beyond the lint formatting fixes.
- Archiving or verifying the earlier `message-rest-crud` change.

## Affected modules

- `src/app/modules/message/message.route.ts` (new).
- `src/app/modules/group/group.route.ts` (remove message routes).
- `src/routes.ts` (register message router).
- `src/app/modules/account/account.service.ts` and
  `src/app/modules/account/account.swagger.ts` (formatting only).
- `src/app/modules/message/message.test.ts` (route-resolution coverage if needed).

## API changes

No URL or contract changes. Existing routes remain:

| Method | Path |
| --- | --- |
| POST | `/api/groups/{groupId}/messages` |
| GET | `/api/groups/{groupId}/messages` |
| PATCH | `/api/groups/{groupId}/messages/{messageId}` |
| DELETE | `/api/groups/{groupId}/messages/{messageId}` |

Realtime behavior (unchanged, now explicitly verified):
- REST POST emits `message:new` with `{ message, sender }` to the group room
  after the database write succeeds.
- Socket.IO `message:send` continues to persist then emit the same event.

## Database changes

None.

## Security considerations

- Route move must preserve `auth()` and `requireGroupMember()` on every message
  route; no endpoint may become reachable without membership checks.
- Registering the message router must not bypass the global `auth()` middleware
  in `src/routes.ts`.
- No change to sender identity derivation or ownership checks.
- Lint fixes affect formatting only and introduce no logic or secret changes.

## Acceptance criteria

- [ ] `src/app/modules/message/message.route.ts` exists and exports a router
      containing all four message endpoints.
- [ ] `group.route.ts` no longer contains or imports message routes.
- [ ] `src/routes.ts` registers the message router, and all four
      `/api/groups/:groupId/messages` endpoints still respond as before.
- [ ] REST POST still returns 201 and emits `message:new` to the group room.
- [ ] Socket.IO `message:send` still emits `message:new` with the same payload.
- [ ] `npm run check` (TypeScript) passes with no errors.
- [ ] `npm run lint` passes with zero errors.
- [ ] `npm test` passes for the full suite.

## Risks and assumptions

- Assumption: existing URLs must not change; the message router is mounted under
  `/groups` rather than becoming a new public path.
- Assumption: "realtime fetching" means receivers get `message:new` immediately
  after a successful send; no polling endpoint change is required.
- Risk: mounting two routers on `/groups` could reorder matching, so route tests
  must confirm group and message endpoints still resolve correctly.
- Risk: lint fixes in `account` files are outside the feature module but are
  explicitly requested; keep them formatting-only.

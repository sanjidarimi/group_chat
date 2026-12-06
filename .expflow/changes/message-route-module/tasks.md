# Tasks: Message route module ownership, realtime send confirmation, and lint/build cleanup

- [x] T1 - Create `src/app/modules/message/message.route.ts`
  - Completion: file exports a Router with POST, GET, PATCH, DELETE message routes
    using `auth()`, `requireGroupMember()`, and `RequestValidator`.
  - Completion note: created `message.route.ts` with all four routes.

- [x] T2 - Remove message routes from `group.route.ts`
  - Completion: `group.route.ts` has no message routes or message imports and only
    group endpoints remain.
  - Completion note: removed message routes and their imports from `group.route.ts`.

- [x] T3 - Register the message router in `src/routes.ts`
  - Completion: message router is mounted under `/groups`; all four message URLs
    are unchanged.
  - Completion note: imported and mounted `messageRouter` at `/groups`.

- [x] T4 - Verify realtime send behavior
  - Completion: REST POST persists then emits `message:new`; Socket.IO
    `message:send` still emits the same event/payload.
  - Completion note: no code change required; REST create and socket send already persist then emit `message:new`, covered by tests.

- [x] T5 - Fix lint errors in `account.service.ts` and `account.swagger.ts`
  - Completion: both files are Prettier-formatted with no behavior change.
  - Completion note: ran Prettier on both files; lint now passes with zero errors.

- [x] T6 - Update message tests for route resolution
  - Completion: tests exercise the message endpoints after the route move, and
    realtime `message:new` emission is asserted.
  - Completion note: existing `message.test.ts` imports `src/routes.ts`, so all CRUD and broadcast assertions now validate the `message.route.ts` registration; no test edits required.

- [x] T7 - Run check, lint, and tests
  - Completion: `npm run check`, `npm run lint`, and `npm test` all pass.
  - Completion note: check passed, lint passed, 40 tests passed.

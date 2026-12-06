# Tasks: POST /api/groups — create group with creator as ADMIN

- [x] T1 - Create `src/app/modules/group/group.validation.ts`
  - Completion: Exports `createGroupSchema` (`name` non-empty trimmed string) and `CreateGroupInput`.
- [x] T2 - Create `src/app/modules/group/group.service.ts`
  - Completion: `createGroupInDb(req)` extracts `userId` via `getAuthenticatedUserId(req)`, generates a unique `inviteCode`, and creates `Group` + `GroupMember` (`role: 'ADMIN'`) inside `prisma.$transaction`.
- [x] T3 - Create `group.controller.ts`, `group.route.ts`, and mount `/groups` in `src/routes.ts`
  - Completion: `POST /api/groups` is protected by `auth()`, validates body with `RequestValidator(createGroupSchema)`, and returns `201` via `manageResponse`.
- [x] T4 - Create `src/app/modules/group/group.swagger.ts` and register in `src/swaggerOptions.ts`
  - Completion: `swaggerJSDoc(swaggerOptions)` includes `/api/groups` under the `Groups` tag with `AuthorizationToken` security.
- [x] T5 - Add `src/app/modules/group/group.test.ts` and verify
  - Completion: `npm run check`, `npm test` (`group.test.ts` 3/3), and `swaggerJSDoc(swaggerOptions)` pass.

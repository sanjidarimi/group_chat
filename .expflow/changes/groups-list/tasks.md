# Tasks: GET /api/groups — list authenticated user's groups

- [x] T1 - Add `listUserGroupsFromDb` in `src/app/modules/group/group.service.ts`
  - Completion: Queries `prisma.groupMember.findMany({ where: { userId }, include: { group: true }, orderBy: { joinedAt: 'desc' } })` and returns mapped group objects including `id`, `name`, `inviteCode`, and `role`.
- [x] T2 - Add `GroupController.listGroups` and `GET /` route
  - Completion: `group.controller.ts` exports `listGroups` returning `200`; `group.route.ts` mounts `GET /` with `auth()`.
- [x] T3 - Add Swagger docs for `GET /api/groups` in `src/app/modules/group/group.swagger.ts`
  - Completion: `group.swagger.ts` adds `GroupListItem`, `ListGroupsSuccessResponse`, and `get` under `/api/groups` with `AuthorizationToken` security.
- [x] T4 - Add tests in `src/app/modules/group/group.test.ts` and verify
  - Completion: `npm run check` and `npm test` pass (`group.test.ts` 5/5), covering `401` unauthenticated and `200` user group listing.

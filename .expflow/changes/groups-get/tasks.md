# Tasks: GET /api/groups/:groupId — group details + member list

- [x] T1 - Create `requireGroupMember` middleware in `src/app/middlewares/group_role.ts`
  - Completion: Exports `requireGroupMember(...roles: GroupRole[])` verifying `GroupMember` for `(groupId, userId)` (`403` on non-member or missing required role).
- [x] T2 - Add `getGroupByIdFromDb` in `src/app/modules/group/group.service.ts`
  - Completion: Fetches `prisma.group.findUnique` with `members` (`userId`, `role`, `joinedAt`), throwing `404` if group is missing.
- [x] T3 - Add `GroupController.getGroupById` and `GET /:groupId` route
  - Completion: `group.controller.ts` exports `getGroupById` returning `200`; `group.route.ts` mounts `GET /:groupId` with `auth()` and `requireGroupMember()`.
- [x] T4 - Add Swagger docs for `GET /api/groups/{groupId}` in `src/app/modules/group/group.swagger.ts` and verify
  - Completion: `npm run check` passes and `swaggerJSDoc(swaggerOptions)` includes `/api/groups/{groupId}`.

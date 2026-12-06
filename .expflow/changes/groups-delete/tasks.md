# Tasks: DELETE /api/groups/:groupId — delete group (admin only)

- [x] T1 - Add `deleteGroupFromDb` in `src/app/modules/group/group.service.ts`
  - Completion: Uses `prisma.$transaction` to delete `Message` records, `GroupMember` records, and the `Group` record for `groupId`, returning `null`.
- [x] T2 - Add `GroupController.deleteGroup` and `DELETE /:groupId` route
  - Completion: `group.controller.ts` exports `deleteGroup` returning `200`; `group.route.ts` mounts `DELETE /:groupId` with `auth()` and `requireGroupMember('ADMIN')`.
- [x] T3 - Add Swagger docs for `DELETE /api/groups/{groupId}` in `src/app/modules/group/group.swagger.ts` and verify
  - Completion: `npm run check` passes and `swaggerJSDoc(swaggerOptions)` includes `delete` under `/api/groups/{groupId}`.

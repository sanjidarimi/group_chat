# Tasks: POST /api/groups/:groupId/leave — leave group

- [x] T1 - Add `leaveGroupInDb` in `src/app/modules/group/group.service.ts`
  - Completion: Rejects sole `ADMIN` with `400`, deletes `GroupMember` and creates `SYSTEM` `Message` in `prisma.$transaction`, returns `null`.
- [x] T2 - Add `GroupController.leaveGroup` and `POST /:groupId/leave` route
  - Completion: `group.controller.ts` exports `leaveGroup` returning `200`; `group.route.ts` mounts `POST /:groupId/leave` with `auth()` and `requireGroupMember()`.
- [x] T3 - Add Swagger docs for `POST /api/groups/{groupId}/leave` in `src/app/modules/group/group.swagger.ts` and verify
  - Completion: `npm run check` passes and `swaggerJSDoc(swaggerOptions)` includes `/api/groups/{groupId}/leave`.

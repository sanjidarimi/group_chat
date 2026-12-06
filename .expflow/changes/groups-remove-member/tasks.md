# Tasks: DELETE /api/groups/:groupId/members/:userId — remove member (admin only)

- [x] T1 - Add `removeMemberFromDb` in `src/app/modules/group/group.service.ts`
  - Completion: Rejects non-member (`404`) and `ADMIN` target (`400`), deletes `GroupMember` and creates `SYSTEM` `Message` in `prisma.$transaction`, emits `member:removed` via `io` when initialized, returns `null`.
- [x] T2 - Add `GroupController.removeMember` and `DELETE /:groupId/members/:userId` route
  - Completion: `group.controller.ts` exports `removeMember` returning `200`; `group.route.ts` mounts `DELETE /:groupId/members/:userId` with `auth()` and `requireGroupMember('ADMIN')`.
- [x] T3 - Add Swagger docs for `DELETE /api/groups/{groupId}/members/{userId}` in `src/app/modules/group/group.swagger.ts` and verify
  - Completion: `npm run check` passes and `swaggerJSDoc(swaggerOptions)` includes `/api/groups/{groupId}/members/{userId}`.

# Tasks: PATCH /api/groups/:groupId — rename group (admin only)

- [x] T1 - Export `renameGroupSchema` and `RenameGroupInput` in `src/app/modules/group/group.validation.ts`
  - Completion: `renameGroupSchema` validates `{ name }` as a non-empty trimmed string.
- [x] T2 - Add `renameGroupInDb` in `src/app/modules/group/group.service.ts`
  - Completion: Updates `prisma.group.update({ where: { id: groupId }, data: { name } })` and returns the updated group.
- [x] T3 - Add `GroupController.renameGroup` and `PATCH /:groupId` route
  - Completion: `group.controller.ts` exports `renameGroup` returning `200`; `group.route.ts` mounts `PATCH /:groupId` with `auth()`, `requireGroupMember('ADMIN')`, and `RequestValidator(renameGroupSchema)`.
- [x] T4 - Add Swagger docs for `PATCH /api/groups/{groupId}` in `src/app/modules/group/group.swagger.ts` and verify
  - Completion: `npm run check` passes and `swaggerJSDoc(swaggerOptions)` includes `patch` under `/api/groups/{groupId}`.

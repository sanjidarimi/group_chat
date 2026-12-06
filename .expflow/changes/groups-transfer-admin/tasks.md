# Tasks: PATCH /api/groups/:groupId/admin — transfer ADMIN role

- [x] T1 - Add `transferAdminSchema` and `TransferAdminInput` in `src/app/modules/group/group.validation.ts`
  - Completion: Exports `transferAdminSchema` (`userId` non-empty trimmed string) and `TransferAdminInput`.
- [x] T2 - Add `transferAdminInDb` in `src/app/modules/group/group.service.ts`
  - Completion: Rejects self-transfer (`400`) and non-member target (`404`), swaps roles (`ADMIN` -> target, `MEMBER` -> requester) inside `prisma.$transaction`, returns `null`.
- [x] T3 - Add `GroupController.transferAdmin` and `PATCH /:groupId/admin` route
  - Completion: `group.controller.ts` exports `transferAdmin` returning `200`; `group.route.ts` mounts `PATCH /:groupId/admin` with `auth()`, `requireGroupMember('ADMIN')`, and `RequestValidator(transferAdminSchema)`.
- [x] T4 - Add Swagger docs for `PATCH /api/groups/{groupId}/admin` in `src/app/modules/group/group.swagger.ts` and verify
  - Completion: `npm run check` passes and `swaggerJSDoc(swaggerOptions)` includes `/api/groups/{groupId}/admin`.

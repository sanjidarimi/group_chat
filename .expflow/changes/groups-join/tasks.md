# Tasks: POST /api/groups/join — join group via invite code

- [x] T1 - Add `joinGroupSchema` and `JoinGroupInput` in `src/app/modules/group/group.validation.ts`
  - Completion: Exports `joinGroupSchema` (`inviteCode` non-empty trimmed string) and `JoinGroupInput`.
- [x] T2 - Add `joinGroupInDb` in `src/app/modules/group/group.service.ts`
  - Completion: Validates `inviteCode` (`404`), checks duplicate membership (`409`), creates `GroupMember` (`MEMBER`) and `SYSTEM` `Message` in `prisma.$transaction`, returns joined group.
- [x] T3 - Add `GroupController.joinGroup` and `POST /join` route
  - Completion: `group.controller.ts` exports `joinGroup` returning `200`; `group.route.ts` mounts `POST /join` with `auth()` and `RequestValidator(joinGroupSchema)`.
- [x] T4 - Add Swagger docs for `POST /api/groups/join` in `src/app/modules/group/group.swagger.ts` and verify
  - Completion: `npm run check` passes and `swaggerJSDoc(swaggerOptions)` includes `/api/groups/join`.

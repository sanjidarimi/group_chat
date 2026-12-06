# Tasks: Shared Group Membership & Role Enforcement Helper

- [x] T1 - Extract `verifyGroupMembership` and add `requireSocketGroupMember` in `src/app/middlewares/group_role.ts`
  - Completion: `group_role.ts` exports `verifyGroupMembership`, `requireGroupMember` (default export), and `requireSocketGroupMember`, all sharing one `GroupMember` query and `403` error handling.
- [x] T2 - Verify `group.route.ts` `:groupId` routes and run `npm run check`
  - Completion: All `:groupId` routes in `group.route.ts` use `requireGroupMember` (`GET /:groupId`, `POST /:groupId/leave` with `requireGroupMember()`; `PATCH /:groupId`, `DELETE /:groupId`, `PATCH /:groupId/admin`, `DELETE /:groupId/members/:userId` with `requireGroupMember('ADMIN')`) and `npm run check` passes.

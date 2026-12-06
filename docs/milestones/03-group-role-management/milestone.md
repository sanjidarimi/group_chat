# Milestone 3: Group & Role Management

**Status:** Pending  
**Order:** 3

## Description

Create groups (auto-assigning `ADMIN` role), join via unique invite codes, rename/delete groups (admin only), transfer admin ownership, and remove members. Every group operation enforces active `GroupMember` status.

## Issues

| #    | Issue                                                                                                                    | Status  |
| ---- | ------------------------------------------------------------------------------------------------------------------------ | ------- |
| 3.1  | [Implement POST /api/groups (create group, creator = ADMIN)](./issues/01-groups-create.md)                               | Pending |
| 3.2  | [Implement GET /api/groups (list user's groups)](./issues/02-groups-list.md)                                             | Pending |
| 3.3  | [Implement GET /api/groups/:groupId (group details + member list)](./issues/03-groups-get.md)                            | Pending |
| 3.4  | [Implement POST /api/groups/join (invite code, creates SYSTEM message)](./issues/04-groups-join.md)                      | Pending |
| 3.5  | [Implement PATCH /api/groups/:groupId (rename, admin only)](./issues/05-groups-rename.md)                                | Pending |
| 3.6  | [Implement DELETE /api/groups/:groupId (delete, admin only)](./issues/06-groups-delete.md)                               | Pending |
| 3.7  | [Implement POST /api/groups/:groupId/leave (member)](./issues/07-groups-leave.md)                                        | Pending |
| 3.8  | [Implement PATCH /api/groups/:groupId/admin (transfer ADMIN, admin only)](./issues/08-groups-transfer-admin.md)          | Pending |
| 3.9  | [Implement DELETE /api/groups/:groupId/members/:userId (remove member, admin only)](./issues/09-groups-remove-member.md) | Pending |
| 3.10 | [Implement membership enforcement middleware (GroupMember check)](./issues/10-groups-membership-middleware.md)           | Pending |

## Acceptance Criteria (Milestone Complete)

- `POST /api/groups` creates a group; creator is assigned `ADMIN` role.
- `GET /api/groups` lists only groups the current user belongs to.
- `GET /api/groups/:groupId` returns group details and member list (members only).
- `POST /api/groups/join` accepts `{ inviteCode }`, adds the user as `MEMBER`, creates a `SYSTEM` message.
- `PATCH /api/groups/:groupId` rename is admin-only.
- `DELETE /api/groups/:groupId` deletes the group and associated data (admin only).
- `POST /api/groups/:groupId/leave` lets a member leave; `ADMIN` must transfer role or delete group first.
- `PATCH /api/groups/:groupId/admin` transfers `ADMIN` to another member (admin only).
- `DELETE /api/groups/:groupId/members/:userId` removes a member (admin only), creates `SYSTEM` message, emits `member:removed`.
- Every group endpoint verifies active `GroupMember` status before proceeding.

## Audit

**Status:** Not started.

The existing codebase has no Group, GroupMember, or group-related routes/controllers. No part of this milestone is implemented.

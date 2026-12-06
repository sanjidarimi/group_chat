# Issue 3.3: Implement GET /api/groups/:groupId (group details + member list)

**Status:** Pending  
**Milestone:** 3 - Group & Role Management

## Description

Get group details and the list of members. Accessible only to members of the group.

## Acceptance Criteria

- Route `GET /api/groups/:groupId` exists and is protected.
- Requester must be a member of the group; non-members are rejected.
- Returns group details (`id`, `name`, `inviteCode`, `createdBy`, `createdAt`).
- Returns member list with each member's `userId`, `role`, `joinedAt`.
- Non-members and non-authenticated requests are rejected.

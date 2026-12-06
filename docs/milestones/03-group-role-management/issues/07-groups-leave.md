# Issue 3.7: Implement POST /api/groups/:groupId/leave (member)

**Status:** Pending  
**Milestone:** 3 - Group & Role Management

## Description

Let a member leave a group. An `ADMIN` must transfer the admin role or delete the group first before leaving.

## Acceptance Criteria

- Route `POST /api/groups/:groupId/leave` exists and is protected.
- Requester must be a member of the group.
- If the requester is the sole `ADMIN`, the request is rejected unless they transfer admin or delete the group first.
- Removes the requester's `GroupMember` record.
- Creates a `SYSTEM` `Message` logging that the user left.
- Returns success confirmation.

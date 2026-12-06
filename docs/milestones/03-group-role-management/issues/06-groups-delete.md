# Issue 3.6: Implement DELETE /api/groups/:groupId (delete, admin only)

**Status:** Pending  
**Milestone:** 3 - Group & Role Management

## Description

Delete a group and its associated data. Admin-only operation.

## Acceptance Criteria

- Route `DELETE /api/groups/:groupId` exists and is protected.
- Requester must be the group's `ADMIN`; members and non-members are rejected.
- Deletes the `Group` record.
- Deletes associated `GroupMember` records.
- Deletes associated `Message` records (or cascades via schema).
- Returns success confirmation.

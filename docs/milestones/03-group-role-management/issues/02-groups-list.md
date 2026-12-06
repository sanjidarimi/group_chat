# Issue 3.2: Implement GET /api/groups (list user's groups)

**Status:** Pending  
**Milestone:** 3 - Group & Role Management

## Description

List all groups the current authenticated user belongs to. Protected endpoint.

## Acceptance Criteria

- Route `GET /api/groups` exists and is protected.
- Returns only groups where the user has an active `GroupMember` record.
- Includes group `id`, `name`, `inviteCode`, and the user's `role` in each group.
- Non-authenticated requests are rejected.

# Issue 3.1: Implement POST /api/groups (create group, creator = ADMIN)

**Status:** Pending  
**Milestone:** 3 - Group & Role Management

## Description

Create a new group. The creator becomes the group's `ADMIN`. Protected endpoint.

## Acceptance Criteria

- Route `POST /api/groups` exists and is protected (requires auth).
- Request body: `{ name }`.
- Creates a `Group` with a unique `inviteCode`.
- Creates a `GroupMember` linking the creator to the group with role `ADMIN`.
- `inviteCode` is unique across groups.
- Returns the created group (including `inviteCode`).
- Non-authenticated requests are rejected.

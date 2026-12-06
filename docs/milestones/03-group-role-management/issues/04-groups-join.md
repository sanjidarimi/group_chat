# Issue 3.4: Implement POST /api/groups/join (invite code, creates SYSTEM message)

**Status:** Pending  
**Milestone:** 3 - Group & Role Management

## Description

Join a group using a unique invite code. Creates the membership as `MEMBER` and emits a `SYSTEM` message logging the join.

## Acceptance Criteria

- Route `POST /api/groups/join` exists and is protected.
- Request body: `{ inviteCode: string }`.
- Validates the invite code exists; invalid code returns an error.
- Creates a `GroupMember` record with role `MEMBER` (rejects if already a member).
- Creates a `SYSTEM` `Message` in the group logging that the user joined.
- Returns success with the joined group.

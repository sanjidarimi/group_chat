# Issue 3.10: Implement membership enforcement middleware (GroupMember check)

**Status:** Pending  
**Milestone:** 3 - Group & Role Management

## Description

Shared middleware that verifies the requesting user is an active `GroupMember` of the target group before any group REST endpoint or Socket.io group event proceeds.

## Acceptance Criteria

- Middleware checks `GroupMember` existence for `userId` (from JWT) and `groupId` (from route param or event payload).
- Non-members receive an error (`You are not a member of this group`).
- Applied to all group REST endpoints and Socket.io group events (`group:join`, `group:leave`, `message:send`, typing, etc.).
- Role-based checks (`ADMIN` only) are layered on top where required.

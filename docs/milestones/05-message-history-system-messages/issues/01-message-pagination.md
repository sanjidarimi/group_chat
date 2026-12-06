# Issue 5.1: Implement GET /api/groups/:groupId/messages?cursor=&limit=20 (cursor-based pagination)

**Status:** Pending  
**Milestone:** 5 - Message History & System Messages

## Description

Fetch paginated message history for a group using cursor-based pagination (default 20 messages per request).

## Acceptance Criteria

- Route `GET /api/groups/:groupId/messages` exists and is protected.
- Requester must be a member of the group.
- Query params: `cursor` (optional messageId), `limit` (optional, default 20).
- Returns up to `limit` messages older than the `cursor` message, ordered newest-first or oldest-first consistently.
- Response includes a way to fetch the next page (next cursor).
- Non-members and non-authenticated requests are rejected.

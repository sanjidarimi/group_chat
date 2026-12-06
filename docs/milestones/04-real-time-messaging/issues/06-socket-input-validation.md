# Issue 4.6: Implement input validation (empty/>1000 chars rejected)

**Status:** Pending  
**Milestone:** 4 - Real-Time Messaging & Rooms

## Description

Reject empty messages and messages exceeding 1,000 characters with an error response/callback.

## Acceptance Criteria

- `message:send` with empty `content` returns `{ success: false, message: "..." }`.
- `message:send` with `content` longer than 1,000 characters returns `{ success: false, message: "..." }`.
- Valid messages (1–1000 chars) are accepted and processed.
- The same validation applies consistently across REST and Socket.io where messages are created.

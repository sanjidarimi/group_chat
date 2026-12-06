# Issue 2.6: Implement REST auth middleware (Authorization: Bearer)

**Status:** Pending  
**Milestone:** 2 - Authentication & Security

## Description

Protect all REST endpoints except `/api/auth/register` and `/api/auth/login` with an authentication middleware that validates the `Authorization: Bearer <token>` header.

## Acceptance Criteria

- An auth middleware validates the `Authorization: Bearer <token>` header on protected routes.
- Missing or malformed header returns 401.
- Invalid/expired JWT returns 401.
- Valid JWT attaches the decoded user (including `userId`) to `req.user` (or equivalent).
- `/api/auth/register` and `/api/auth/login` are excluded from the middleware.

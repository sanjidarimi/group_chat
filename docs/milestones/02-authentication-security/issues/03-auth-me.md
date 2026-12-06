# Issue 2.3: Implement GET /api/auth/me (protected profile retrieval)

**Status:** Pending  
**Milestone:** 2 - Authentication & Security

## Description

Retrieve the current authenticated user's profile. Protected endpoint requiring a valid JWT.

## Acceptance Criteria

- Route `GET /api/auth/me` exists.
- Requires `Authorization: Bearer <token>` header; missing/invalid token returns 401.
- Returns the authenticated user's profile (`id`, `name`, `email`, etc.) excluding password hash.
- `userId` is extracted from the verified JWT payload.

# Issue 2.1: Implement POST /api/auth/register (public)

**Status:** Pending  
**Milestone:** 2 - Authentication & Security

## Description

Register a new user account. Public endpoint — no authentication required. Password must be hashed with bcrypt before storage.

## Acceptance Criteria

- Route `POST /api/auth/register` exists and is publicly accessible.
- Request body: `{ name, email, password }`.
- Creates a `User` record with a hashed `password`.
- `email` uniqueness enforced (duplicate registration returns an error).
- Returns success response with the created user (excluding password hash).
- No `Authorization` header required.

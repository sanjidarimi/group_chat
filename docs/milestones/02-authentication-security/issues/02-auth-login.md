# Issue 2.2: Implement POST /api/auth/login (public) with JWT issuance

**Status:** Pending  
**Milestone:** 2 - Authentication & Security

## Description

Authenticate a user and issue a signed JWT. Public endpoint — no authentication required.

## Acceptance Criteria

- Route `POST /api/auth/login` exists and is publicly accessible.
- Request body: `{ email, password }`.
- Validates email existence and password match against the stored bcrypt hash.
- Returns a signed JWT (secret `JWT_SECRET`, expiry `JWT_EXPIRES_IN`).
- Invalid credentials return an error (no email enumeration via differing messages/timing).
- No `Authorization` header required.

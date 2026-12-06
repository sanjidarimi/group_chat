# Issue 2.4: Implement bcrypt password hashing

**Status:** Pending  
**Milestone:** 2 - Authentication & Security

## Description

Hash user passwords with `bcrypt` before persisting to the database, and compare hashes during login. Passwords must never be stored or logged in plain text.

## Acceptance Criteria

- `bcrypt` is used to hash passwords on registration and password change.
- `bcrypt.compare` is used to verify passwords on login.
- Password hashes are never returned in API responses or written to logs.
- Salt rounds are configured (recommended >= 10 in production, lower acceptable in tests).

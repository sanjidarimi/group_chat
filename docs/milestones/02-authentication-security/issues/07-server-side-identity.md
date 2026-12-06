# Issue 2.7: Enforce server-side identity from JWT (never trust client payloads)

**Status:** Pending  
**Milestone:** 2 - Authentication & Security

## Description

`senderId`/`userId` is always extracted from the verified JWT payload — never trusted from client event payloads or request bodies. This prevents clients from impersonating other users.

## Acceptance Criteria

- All message-sending and group-mutating operations derive `userId` from the JWT payload (REST `req.user` or Socket.io `socket.data.user`).
- Client-supplied `userId`/`senderId` fields in request/event payloads are ignored for authorization/action purposes.
- A user can only act on resources they own or are authorized for based on the JWT identity.

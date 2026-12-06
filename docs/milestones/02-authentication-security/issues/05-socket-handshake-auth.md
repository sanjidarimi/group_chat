# Issue 2.5: Implement Socket.io handshake JWT verification (io.use middleware)

**Status:** Pending  
**Milestone:** 2 - Authentication & Security

## Description

Clients pass their JWT via the handshake `auth` object (`{ token: "<JWT>" }`). `io.use()` verifies the token before allowing the connection; unauthenticated connections are immediately rejected.

## Acceptance Criteria

- Socket.io server registers an `io.use()` middleware.
- Middleware reads `socket.handshake.auth.token`.
- Token is verified with `JWT_SECRET`; valid tokens attach the decoded user to the socket.
- Invalid/missing tokens cause the connection to be rejected (error passed to `next`).
- Authenticated socket events can access the verified `userId` from `socket.data.user` (or equivalent).

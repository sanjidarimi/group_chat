# Issue 1.4: Initialize Socket.io server integrated with Express

**Status:** Pending  
**Milestone:** 1 - Project Setup & Database Schema

## Description

Initialize a Socket.io server instance and attach it to the Express HTTP server so real-time events can be handled alongside REST routes. The server must support JWT-based handshake authentication (see Milestone 2).

## Acceptance Criteria

- Socket.io server is instantiated and bound to the same HTTP server as Express.
- Socket.io is exposed for use by route/event modules (importable without circular dependencies).
- The Express server still starts and listens on `configs.port`.
- No crash on startup when no clients are connected.

# Issue 6.4: Implement multi-connection online presence tracking (socket count per user)

**Status:** Pending  
**Milestone:** 6 - Typing Indicators & Online Presence

## Description

Track active socket connections per user so a user remains online across multiple tabs/devices until all sockets close.

## Acceptance Criteria

- A counter of active sockets per user is maintained (in memory or a shared store).
- Connecting a socket increments the user's connection count.
- Disconnecting a socket decrements the user's connection count.
- User is considered online while connection count > 0.
- Multiple tabs/devices for the same user are all tracked.

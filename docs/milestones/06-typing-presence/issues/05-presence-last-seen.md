# Issue 6.5: Implement lastSeen update & offline detection on final disconnect

**Status:** Pending  
**Milestone:** 6 - Typing Indicators & Online Presence

## Description

Update the `User.lastSeen` field and mark the user offline only after their final tab/device disconnects.

## Acceptance Criteria

- `User` model has a `lastSeen` field.
- `lastSeen` is updated on activity/connect.
- When a user's last socket disconnects (connection count reaches 0), `lastSeen` is set to the current time and the user is marked offline.
- Closing one of multiple tabs does NOT mark the user offline until all sockets close.

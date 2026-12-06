# Milestone 6: Typing Indicators & Online Presence

**Status:** Pending  
**Order:** 6

## Description

Real-time typing indicators (`typing:start`/`typing:stop`) broadcast to active room members, plus multi-connection online presence tracking so a user is marked offline (`lastSeen` updated) only after their final tab/device disconnects.

## Issues

| #   | Issue                                                                                                                      | Status  |
| --- | -------------------------------------------------------------------------------------------------------------------------- | ------- |
| 6.1 | [Implement Socket.io typing:start (validate, emit typing:update isTyping:true)](./issues/01-typing-start.md)               | Pending |
| 6.2 | [Implement Socket.io typing:stop (emit typing:update isTyping:false)](./issues/02-typing-stop.md)                          | Pending |
| 6.3 | [Implement Socket.io typing:update broadcast to room (except typer)](./issues/03-typing-update.md)                         | Pending |
| 6.4 | [Implement multi-connection online presence tracking (socket count per user)](./issues/04-presence-connection-tracking.md) | Pending |
| 6.5 | [Implement lastSeen update & offline detection on final disconnect](./issues/05-presence-last-seen.md)                     | Pending |
| 6.6 | [Implement presence:update broadcast on first connect / last disconnect](./issues/06-presence-update.md)                   | Pending |

## Acceptance Criteria (Milestone Complete)

- `typing:start` validates membership and emits `typing:update` (`isTyping: true`) to the room.
- `typing:stop` validates membership and emits `typing:update` (`isTyping: false`) to the room.
- `typing:update` (`{ groupId, userId, isTyping }`) is broadcast to all room members except the typer.
- Active socket connections per user are tracked; the user is online while any socket is open.
- `lastSeen` is updated and the user is marked offline only when the final socket disconnects.
- `presence:update` (`{ userId, isOnline, lastSeen }`) is emitted to shared group rooms on first connect and last disconnect.
- All typing/presence events verify membership before proceeding.

## Audit

**Status:** Not started.

The existing codebase has no typing indicators, no presence tracking, no `lastSeen` field on any chat model, and no Socket.io server. No part of this milestone is implemented.

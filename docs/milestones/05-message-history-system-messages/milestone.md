# Milestone 5: Message History & System Messages

**Status:** Pending  
**Order:** 5

## Description

Efficient message history loading via cursor-based pagination (20 messages per page), plus automatic system messages when users join, leave, or are removed from a group.

## Issues

| #   | Issue                                                                                                                       | Status  |
| --- | --------------------------------------------------------------------------------------------------------------------------- | ------- |
| 5.1 | [Implement GET /api/groups/:groupId/messages?cursor=&limit=20 (cursor-based pagination)](./issues/01-message-pagination.md) | Pending |
| 5.2 | [Implement system message on user join](./issues/02-system-message-join.md)                                                 | Pending |
| 5.3 | [Implement system message on user leave](./issues/03-system-message-leave.md)                                               | Pending |
| 5.4 | [Implement system message on member removal](./issues/04-system-message-remove.md)                                          | Pending |

## Acceptance Criteria (Milestone Complete)

- `GET /api/groups/:groupId/messages?cursor=<messageId>&limit=20` returns paginated message history (default 20 per request).
- Cursor-based pagination uses the last message `id` as the cursor for the next page.
- Only group members can fetch message history.
- `SYSTEM` messages are automatically created when a user joins a group.
- `SYSTEM` messages are automatically created when a user leaves a group.
- `SYSTEM` messages are automatically created when a member is removed.
- `Message.type` distinguishes `TEXT` vs `SYSTEM`.

## Audit

**Status:** Not started.

The existing codebase has no message model, no message history endpoint, and no system-message logic. No part of this milestone is implemented.

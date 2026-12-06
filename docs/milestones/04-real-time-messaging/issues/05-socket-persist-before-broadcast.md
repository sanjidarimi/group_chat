# Issue 4.5: Implement persist-before-broadcast (Prisma write before emit)

**Status:** Pending  
**Milestone:** 4 - Real-Time Messaging & Rooms

## Description

Messages are written to MongoDB via Prisma before `message:new` is emitted to the room, ensuring messages persist across server restarts and are never lost.

## Acceptance Criteria

- The `Message` record is created in MongoDB before `message:new` is emitted.
- If the database write fails, `message:new` is not emitted and an error acknowledgement is returned.
- Messages persist across server restarts (verifiable by reconnecting and fetching history).

# Issue 1.2: Define Prisma data models (User, Group, GroupMember, Message)

**Status:** Pending  
**Milestone:** 1 - Project Setup & Database Schema

## Description

Define the four core data models from `project.docs.md`:

- **User:** `id`, `name`, `email`, `password`, `lastSeen`, `createdAt` (`email` unique; `password` hashed with bcrypt)
- **Group:** `id`, `name`, `inviteCode`, `createdBy`, `createdAt` (`inviteCode` unique)
- **GroupMember:** `id`, `groupId`, `userId`, `role`, `joinedAt` (`role`: `ADMIN` \| `MEMBER`; compound unique on `(groupId, userId)`)
- **Message:** `id`, `groupId`, `senderId`, `content`, `type`, `createdAt` (`type`: `TEXT` \| `SYSTEM`)

## Acceptance Criteria

- All four models exist in the Prisma schema with the exact fields above.
- `email` and `inviteCode` are unique.
- Compound unique constraint on `GroupMember(groupId, userId)`.
- `GroupMember.role` restricted to `ADMIN`/`MEMBER`.
- `Message.type` restricted to `TEXT`/`SYSTEM`.
- Relations: `Group.createdBy` → `User`; `GroupMember.groupId` → `Group`, `userId` → `User`; `Message.groupId` → `Group`, `senderId` → `User`.
- `prisma validate` passes and `prisma migrate dev` / `db push` applies cleanly to MongoDB.

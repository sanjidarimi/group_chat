# Issue 1.1: Align Prisma schema to MongoDB + Prisma 6.x

**Status:** Completed  
**Milestone:** 1 - Project Setup & Database Schema

## Description

The `project.docs.md` spec requires MongoDB (Atlas or local replica set) with Prisma ORM v6.x. The existing Prisma schema (`prisma/schema/schema.prisma`) uses the `postgresql` provider and Prisma `7.x`, with a different model set. This issue realigns the schema to the documented stack.

## Acceptance Criteria

- `prisma/schema/schema.prisma` uses `provider = "mongodb"`.
- Prisma dependency is `6.x` (downgrade from `7.x` if needed).
- `npx prisma generate` produces a Prisma Client targeting MongoDB.
- Schema is valid (`prisma validate` passes).

## Notes

The existing account/profile/refresh-token/rate-limit models are a separate auth domain and should not be deleted; they coexist with the new chat models unless a schema consolidation is planned in a later milestone.

# Issue 1.5: Generate Prisma client and push schema to MongoDB

**Status:** Pending  
**Milestone:** 1 - Project Setup & Database Schema

## Description

Generate the Prisma Client and push the schema to MongoDB so the database tables/collections exist for the chat models. MongoDB must be configured as a replica set (required by Prisma for MongoDB transactions).

## Acceptance Criteria

- `npx prisma generate` runs without errors and produces `node_modules/@prisma/client`.
- `npx prisma db push` successfully creates collections for `User`, `Group`, `GroupMember`, `Message`.
- MongoDB connection string uses `retryWrites=true&w=majority` (replica set).
- A smoke test can insert and query a `User` record through Prisma Client.

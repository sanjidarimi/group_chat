# Issue 1.3: Set up environment variables (.env.example)

**Status:** Pending  
**Milestone:** 1 - Project Setup & Database Schema

## Description

Create/maintain `.env.example` documenting all required environment variables for the chat backend so developers can copy it to `.env` and fill in credentials.

## Acceptance Criteria

- `.env.example` exists at project root.
- Documents the following variables with description and example:
  - `PORT` — Server port (example `5000`)
  - `NODE_ENV` — `development` / `production` (example `development`)
  - `DATABASE_URL` — MongoDB connection string supporting replica set (example `mongodb+srv://user:pass@cluster.mongodb.net/groupchat?retryWrites=true&w=majority`)
  - `JWT_SECRET` — Secret key for signing JWTs (example `super_secret_jwt_key_change_me`)
  - `JWT_EXPIRES_IN` — Token expiration duration (example `7d`)
  - `CLIENT_URL` — Allowed CORS origin(s) (example `http://localhost:3000`)
- `project.docs.md` "Environment Configuration" section matches `.env.example`.

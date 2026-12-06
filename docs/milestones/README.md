# Development Milestones

This folder tracks the implementation milestones for the **Real-Time Group Chat Application (Backend)** as specified in `project.docs.md`. Each milestone is a subdirectory containing:

- `milestone.md` — milestone description, status, and linked issues
- `issues/` — one Markdown file per implementation issue

## Milestones

| #   | Milestone                                                                              | Status      | Issues |
| --- | -------------------------------------------------------------------------------------- | ----------- | ------ |
| 1   | [Project Setup & Database Schema](./01-project-setup-database/milestone.md)            | In Progress | 5      |
| 2   | [Authentication & Security](./02-authentication-security/milestone.md)                 | Pending     | 7      |
| 3   | [Group & Role Management](./03-group-role-management/milestone.md)                     | Pending     | 10     |
| 4   | [Real-Time Messaging & Rooms](./04-real-time-messaging/milestone.md)                   | Pending     | 6      |
| 5   | [Message History & System Messages](./05-message-history-system-messages/milestone.md) | Pending     | 4      |
| 6   | [Typing Indicators & Online Presence](./06-typing-presence/milestone.md)               | Pending     | 6      |

## Progress Summary

| Milestone                              | Issues Total | Completed | Pending | Progress |
| -------------------------------------- | ------------ | --------- | ------- | -------- |
| 1. Project Setup & Database Schema     | 5            | 1         | 4       | 20%      |
| 2. Authentication & Security           | 7            | 0         | 7       | 0%       |
| 3. Group & Role Management             | 10           | 0         | 10      | 0%       |
| 4. Real-Time Messaging & Rooms         | 6            | 0         | 6       | 0%       |
| 5. Message History & System Messages   | 4            | 0         | 4       | 0%       |
| 6. Typing Indicators & Online Presence | 6            | 0         | 6       | 0%       |
| **Total**                              | **38**       | **1**     | **37**  | **3%**   |

## Audit Notes

An implementation audit was performed against the existing codebase (see each milestone's audit section). Key findings:

- **Authentication:** A robust auth system exists (`src/app/modules/account/`) with register/sign-in, bcrypt hashing, JWT access + refresh tokens, OTP verification, and password reset — but it runs on **PostgreSQL with Prisma 7.x**, uses different endpoint names (`sign-up`/`sign-in` vs `register`/`login`), and has **no Socket.io handshake authentication**. Per the `project.docs.md` spec it is **partially implemented**; all auth issues remain pending.
- **Groups, messaging, typing, presence:** Not implemented. No Socket.io, no Group/GroupMember/Message models, no real-time features. All issues in milestones 3–6 remain pending.

No issue has been fully implemented per the `project.docs.md` specification, so no issue file has been removed. Issue 1.1 (Prisma schema → MongoDB + Prisma 6.x) is marked completed; the schema now uses `provider = "mongodb"` with Prisma v6.x and passes `prisma validate` and `prisma generate`.

## Conventions

- Issue files are named `<NN>-<short-slug>.md`.
- Issue status values: `pending`, `in-progress`, `completed`.
- A milestone is complete only when all its issues are `completed` and verified in the codebase.

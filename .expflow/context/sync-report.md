# Context Sync Report

Generated: 2026-12-05T13:34:40.153Z
Database: prisma
Status: drift detected

## Detected modules

| Module  | Route        | Context            | Status     |
| ------- | ------------ | ------------------ | ---------- |
| account | /api/auth    | modules/auth.md    | documented |
| profile | /api/profile | modules/profile.md | documented |

## Detected models

| Name            | Source                              |
| --------------- | ----------------------------------- |
| Account         | prisma/schema/account.schema.prisma |
| Profile         | prisma/schema/profile.schema.prisma |
| RateLimit       | prisma/schema/account.schema.prisma |
| RefreshToken    | prisma/schema/account.schema.prisma |
| SocialAccount   | prisma/schema/account.schema.prisma |
| SocialLoginCode | prisma/schema/account.schema.prisma |

## Proposed changes

- Update the model registry in `.expflow/context/database/schema-overview.md`.

Run `npx exp-node-server ai sync --apply` to update managed sections and create missing stubs.

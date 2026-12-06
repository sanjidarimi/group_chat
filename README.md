# Real-Time Group Chat Backend

A production-oriented real-time group chat backend built with **Node.js, Express 5, TypeScript (ESM), Socket.IO, Prisma 6, and MongoDB**. Users register, authenticate with JWT, create or join groups through invite codes, manage group membership and roles, exchange persisted real-time messages, see typing indicators, and track multi-connection online presence.

This README is the primary technical documentation and development rulebook for the project. It is derived from the current source code, not from assumptions. Where existing documents are stale, this README follows the source and records the discrepancy.

> **Source of truth:** `src/`, `prisma/schema/schema.prisma`, and `package.json`. Documentation files such as `docs/project.docs.md`, `docs/audit/*`, and `.expflow/context/*` are reference material and may lag behind the implementation.

---

## Table of Contents

- [Project Overview](#project-overview)
- [System Architecture](#system-architecture)
- [Project Structure](#project-structure)
- [Installation and Setup](#installation-and-setup)
- [Environment Variables](#environment-variables)
- [Database Documentation](#database-documentation)
- [Authentication and Authorization](#authentication-and-authorization)
- [Module Documentation](#module-documentation)
- [REST API Documentation](#rest-api-documentation)
- [Socket.IO Documentation](#socketio-documentation)
- [Business Logic](#business-logic)
- [Validation and Error Handling](#validation-and-error-handling)
- [Testing](#testing)
- [Security Guidelines](#security-guidelines)
- [Development Guidelines](#development-guidelines)
- [AI Agent Instructions](#ai-agent-instructions)
- [Project Status](#project-status)
- [Development Roadmap](#development-roadmap)
- [Troubleshooting](#troubleshooting)
- [Reference Documents](#reference-documents)

---

## Project Overview

### Purpose

The project is the backend for a group chat application. It exposes a REST API for account and group management and a Socket.IO interface for real-time messaging, typing indicators, and presence updates. All messages are persisted in MongoDB before they are broadcast.

### Implemented Features

- **JWT authentication** with bcrypt password hashing.
- **REST authentication middleware** supporting `Authorization: Bearer <token>` and an `access_token` cookie.
- **Socket.IO handshake authentication** using `socket.handshake.auth.token`.
- **Account management**: register, login, current profile, change password.
- **Group management**: create, list, inspect, join by invite code, rename, delete, leave, transfer admin, remove member.
- **Role management**: `ADMIN` and `MEMBER` group roles enforced by middleware.
- **Real-time messaging**: room-scoped `message:send` and `message:new`, persisted before broadcast.
- **Message history**: cursor-based pagination ordered newest-first.
- **System messages**: join, leave, and member removal events are recorded as `SYSTEM` messages.
- **Typing indicators**: `typing:start`, `typing:stop`, and `typing:update`.
- **Multi-connection presence**: a user stays online until the last socket disconnects; `lastSeen` is persisted.
- **Swagger UI** at `/docs` (enabled outside production by default).
- **Structured logging** with pino.
- **Graceful shutdown** for HTTP and Prisma connections.

### Technology Stack

| Layer | Technology |
| --- | --- |
| Runtime | Node.js `>=22.12.0` |
| Language | TypeScript 5.9 (ESM, `"type": "module"`) |
| HTTP framework | Express 5 |
| Real-time | Socket.IO 4.8 |
| Database | MongoDB |
| ORM | Prisma 6 (`provider = "mongodb"`) |
| Validation | Zod 4 |
| Authentication | `jsonwebtoken` (HS256), `bcrypt` |
| API docs | `swagger-jsdoc`, `swagger-ui-express` |
| Logging | pino / pino-pretty |
| Testing | Vitest 5, Supertest |
| Tooling | ESLint, Prettier, tsx, TypeScript |

### Architecture Style

The codebase uses a modular Express architecture:

```text
route -> validation -> controller -> service -> Prisma -> MongoDB
```

- Routes wire middleware and controllers.
- Controllers translate HTTP requests into service calls and format responses.
- Services own business logic and database access.
- Validation schemas are the source of request payload types.
- Cross-cutting behavior lives in `src/app/middlewares`, `src/app/lib`, and `src/app/utils`.
- Socket.IO handlers live beside their modules as `<module>.socket.ts`.

---

## System Architecture

```mermaid
flowchart LR
    Client[Web or Mobile Client]

    subgraph HTTP["HTTP / REST"]
        App[Express 5 app]
        Helmet[Helmet, CORS, cookie-parser]
        Gate[/api auth gate]
        Routers[Module routers]
        Controllers[Controllers]
        Services[Services]
        Swagger[Swagger UI /docs]
    end

    subgraph Realtime["Socket.IO"]
        IO[Socket.IO server]
        SocketAuth[Handshake JWT middleware]
        Handlers[Group, message, presence handlers]
    end

    subgraph Data["Persistence"]
        Prisma[Prisma Client singleton]
        Mongo[(MongoDB replica set)]
    end

    Client -->|REST| App
    Client <-->|WebSocket / polling| IO

    App --> Helmet
    App --> Swagger
    App --> Gate
    Gate --> Routers
    Routers --> Controllers
    Controllers --> Services
    Services --> Prisma
    Prisma --> Mongo

    IO --> SocketAuth
    SocketAuth --> Handlers
    Handlers --> Services
```

### Startup and Shutdown

`src/server.ts`:

1. Connects Prisma with `prisma.$connect()`.
2. Starts the HTTP server on `0.0.0.0:PORT`.
3. Initializes Socket.IO with `initSocketIO(server)`.
4. Registers `SIGTERM` / `SIGINT` handlers that stop accepting connections, disconnect Prisma, and exit.
5. Logs unhandled promise rejections.

`src/app.ts` builds the Express application:

1. Sets `trust proxy` from `TRUST_PROXY`.
2. Disables `x-powered-by`.
3. Applies Helmet.
4. Mounts Swagger UI at `/docs` when enabled.
5. Applies CORS with credentials.
6. Applies JSON and URL-encoded body parsing with a `1mb` limit.
7. Applies `cookie-parser`.
8. Mounts the API router at `/api`.
9. Adds `GET /` health response.
10. Adds the 404 handler and global error handler.

### Request Flow

```mermaid
sequenceDiagram
    participant C as Client
    participant R as routes.ts (/api)
    participant A as auth()
    participant V as RequestValidator (Zod)
    participant Ctl as Controller
    participant S as Service
    participant P as Prisma
    participant D as MongoDB

    C->>R: HTTP request
    alt POST /auth/register or /auth/login
        R->>V: public route
    else all other /api routes
        R->>A: verify JWT
        A-->>R: req.user
        R->>V: validate body
    end
    V->>Ctl: parsed request
    Ctl->>S: service call
    S->>P: query / transaction
    P->>D: MongoDB operation
    D-->>P: result
    P-->>S: result
    S-->>Ctl: data
    Ctl-->>C: JSON response envelope
```

### Message Flow

```mermaid
sequenceDiagram
    participant C as Client
    participant IO as Socket.IO
    participant M as message:send handler
    participant DB as MongoDB via Prisma
    participant Room as groupId room

    C->>IO: connect({ auth: { token } })
    IO->>IO: socketAuthMiddleware
    IO-->>C: connected
    C->>IO: group:join { groupId }
    IO->>DB: verify GroupMember
    IO->>IO: socket.join(groupId)
    C->>IO: message:send { groupId, content } + ack
    IO->>DB: verify GroupMember
    IO->>DB: create Message(type=TEXT)
    DB-->>IO: message + sender
    IO-->>C: ack { success: true, data: { message } }
    IO-->>Room: message:new { message, sender }
```

---

## Project Structure

```text
.
├── .env.example                 # Example environment variables (currently stale; see known issues)
├── .prettierrc                  # Prettier configuration
├── .prettierignore
├── AGENTS.md                    # ExpFlow workflow rules for agents
├── Dockerfile                   # Multi-stage production image
├── docker-compose.yml           # Local database service (currently PostgreSQL; incompatible with MongoDB)
├── eslint.config.js
├── package.json
├── prisma.config.ts
├── tsconfig.json
├── vitest.config.ts
├── prisma/
│   └── schema/
│       └── schema.prisma        # MongoDB Prisma schema
├── src/
│   ├── app.ts                   # Express app construction
│   ├── server.ts                # Process entrypoint, DB connect, Socket.IO init, shutdown
│   ├── routes.ts                # /api auth gate and module route mounting
│   ├── swaggerOptions.ts        # OpenAPI definition assembled from module swagger files
│   └── app/
│       ├── configs/
│       │   └── index.ts         # Zod-validated environment configuration
│       ├── errors/
│       │   └── zodError.ts      # Zod error normalization
│       ├── lib/
│       │   ├── logger.ts        # pino logger
│       │   ├── prisma.ts        # PrismaClient singleton
│       │   └── socket.ts        # Socket.IO initialization and handler registration
│       ├── middlewares/
│       │   ├── auth.ts          # REST JWT authentication
│       │   ├── global_error_handler.ts
│       │   ├── group_role.ts    # REST and Socket.IO group membership/role checks
│       │   ├── not_found_api.ts
│       │   ├── request_validator.ts
│       │   └── uploader.ts      # Multer memory upload (currently unused)
│       ├── modules/
│       │   ├── account/
│       │   │   ├── account.route.ts
│       │   │   ├── account.controller.ts
│       │   │   ├── account.service.ts
│       │   │   ├── account.validation.ts
│       │   │   ├── account.swagger.ts
│       │   │   ├── account.socket.ts
│       │   │   └── account.test.ts
│       │   ├── group/
│       │   │   ├── group.route.ts
│       │   │   ├── group.controller.ts
│       │   │   ├── group.service.ts
│       │   │   ├── group.validation.ts
│       │   │   ├── group.swagger.ts
│       │   │   ├── group.socket.ts
│       │   │   └── group.test.ts
│       │   ├── message/
│       │   │   ├── message.controller.ts
│       │   │   ├── message.service.ts
│       │   │   ├── message.validation.ts
│       │   │   ├── message.swagger.ts
│       │   │   ├── message.socket.ts
│       │   │   └── message.test.ts
│       │   └── presence/
│       │       ├── presence.service.ts
│       │       ├── presence.validation.ts
│       │       ├── presence.socket.ts
│       │       └── presence.test.ts
│       ├── types/
│       │   ├── error.d.ts
│       │   └── express.d.ts
│       └── utils/
│           ├── app_error.ts
│           ├── auth_cookie.ts       # Cookie token helpers (currently unused)
│           ├── catch_async.ts
│           ├── cloudinary.ts        # Cloudinary upload helper (currently unused)
│           ├── identity.ts
│           ├── JWT.ts
│           ├── mail_sender.ts       # Nodemailer helper (currently unused)
│           ├── manage_response.ts
│           ├── otp.ts               # OTP helpers (currently unused)
│           ├── password.ts
│           └── session.ts           # Refresh-token session helper (currently unused and not type-safe)
├── docs/
│   ├── project.docs.md          # Original project documentation (partially stale)
│   ├── audit/
│   │   ├── PROJECT_AUDIT.md
│   │   └── PENDING_WORK.md
│   └── milestones/              # Milestone and issue specifications
└── .expflow/                    # ExpFlow context, rules, workflows, and change proposals
```

### Notes on Structure

- `dist/` is generated by `npm run build` and is git-ignored.
- `node_modules/` is installed and git-ignored.
- `.env` is git-ignored and must never be committed.
- `.expflow/context/*` is documentation, not runtime code. Some context files are stale (for example, they mention PostgreSQL, profiles, queues, and rate limiting that are not present in the current runtime).

---

## Installation and Setup

### Prerequisites

- **Node.js `>=22.12.0`** (see `package.json` `engines`).
- **npm** (the repository includes `package-lock.json`).
- **MongoDB** reachable through `DATABASE_URL`.
  - Prisma MongoDB transactions require a **replica set**. MongoDB Atlas clusters satisfy this; a local standalone `mongod` does not.
- Optional: Docker for containerized deployment.

### 1. Install Dependencies

```bash
npm install
```

Use `npm ci` when installing from a lockfile in CI or Docker.

### 2. Configure Environment

```bash
cp .env.example .env
```

Then edit `.env` and provide a valid MongoDB URL and a JWT secret of **at least 32 characters**.

> **Known issue:** the committed `.env.example` currently contains a `JWT_SECRET` shorter than 32 characters. Copying it unchanged causes the configuration validator to exit with code 1. Replace the secret with a strong value, for example:
>
> ```bash
> openssl rand -hex 32
> ```

### 3. Generate the Prisma Client

```bash
npx prisma generate
```

### 4. Push the Schema to MongoDB

```bash
npx prisma db push
```

For MongoDB, use `prisma db push` (or `prisma migrate` where supported by your Prisma version and setup). The `db:migrate` and `db:deploy` npm scripts are SQL-migration oriented and are not the normal workflow for the current MongoDB schema.

### 5. Run the Application

```bash
# Development with hot reload
npm run dev

# Type-check only
npm run check

# Production build
npm run build
npm start
```

The HTTP server listens on `PORT` (default `5000`). Swagger UI is available at `http://localhost:5000/docs` when enabled.

### 6. Verify

```bash
npm test
npm run lint
npm run check
```

Current results are documented in [Project Status](#project-status). At the time of this README, `npm test` passes but `npm run check` and `npm run lint` fail.

### Docker

The `Dockerfile` is a multi-stage build:

1. Installs dependencies with `npm ci`.
2. Runs `npx prisma generate`.
3. Runs `npm run build`.
4. Copies the generated Prisma client, schema, and `dist/` into a production image.
5. Runs `node dist/server.js` as the `node` user.

> **Known issue:** `docker-compose.yml` currently defines a **PostgreSQL 16** service. The application schema uses **MongoDB**, so this compose file does not provide a compatible database. Use MongoDB Atlas or add a MongoDB service before relying on Docker Compose.

### npm Scripts

| Script | Command | Purpose |
| --- | --- | --- |
| `npm run dev` | `tsx watch src/server.ts` | Development with hot reload |
| `npm start` | `node dist/server.js` | Run compiled output |
| `npm run build` | `tsc` | Compile to `dist/` |
| `npm run check` | `tsc --noEmit` | Type-check only |
| `npm test` | `vitest run` | Run tests once |
| `npm run test:watch` | `vitest` | Watch mode |
| `npm run lint` | `eslint .` | Lint |
| `npm run lint:fix` | `eslint . --fix` | Lint and auto-fix |
| `npm run format` | `prettier --write .` | Format files |
| `npm run db:migrate` | `prisma migrate dev` | SQL migration workflow |
| `npm run db:deploy` | `prisma migrate deploy` | SQL migration deployment |

---

## Environment Variables

Environment variables are validated at startup by `src/app/configs/index.ts` using Zod. Invalid configuration prints the issues and exits with code 1.

### Supported Variables

| Variable | Required | Default | Description |
| --- | --- | --- | --- |
| `NODE_ENV` | No | `development` | `development`, `production`, or `test` |
| `PORT` | No | `5000` | HTTP port |
| `DATABASE_URL` | **Yes** | — | MongoDB connection string (must be a valid URL) |
| `BCRYPT_SALT_ROUNDS` | No | `12` (`4` in test) | bcrypt cost, 4–16 |
| `JWT_SECRET` | Conditional | — | Access-token secret, minimum 32 characters |
| `ACCESS_TOKEN` | Conditional | — | Alternative access-token secret, minimum 32 characters |
| `JWT_EXPIRES_IN` | No | — | Access-token lifetime; overrides `ACCESS_EXPIRES` |
| `ACCESS_EXPIRES` | No | `15m` | Access-token lifetime when `JWT_EXPIRES_IN` is unset |
| `REFRESH_EXPIRES_DAYS` | No | `30` | Refresh-token lifetime in days (config only; no refresh endpoint exists) |
| `VERIFIED_TOKEN` | No | access secret | Verification-token secret |
| `RESET_SECRET` | No | access secret | Password-reset secret |
| `RESET_EXPIRES` | No | `15m` | Password-reset lifetime |
| `CLIENT_URL` | No | — | Frontend URL used for CORS when `CORS_ORIGINS` is unset |
| `FRONT_END_URL` | No | `CLIENT_URL` or `http://localhost:3000` | Frontend URL used for CORS and links |
| `CORS_ORIGINS` | No | frontend URL | Comma-separated allowed origins |
| `TRUST_PROXY` | No | `0` | Number of reverse proxies in front of the app |
| `APP_USER_EMAIL` | No | — | SMTP username (email helper is currently unused) |
| `APP_PASSWORD` | No | — | SMTP password (email helper is currently unused) |
| `MAIL_FROM` | No | `APP_USER_EMAIL` | From address (email helper is currently unused) |
| `CLOUD_NAME` | No | — | Cloudinary cloud name (upload helper is currently unused) |
| `CLOUD_API_KEY` | No | — | Cloudinary API key |
| `CLOUD_API_SECRET` | No | — | Cloudinary API secret |
| `ENABLE_SWAGGER` | No | `true` outside production | `true` or `false` |
| `DEVELOPMENT_BASE_URL` | No | `http://localhost:5000` | Swagger development server |
| `PRODUCTION_BASE_URL` | No | empty | Swagger production server |

### Secret Rules

- At least one of `JWT_SECRET` or `ACCESS_TOKEN` must be set.
- The chosen secret must be at least 32 characters.
- `ACCESS_TOKEN` takes precedence over `JWT_SECRET` when both are present.
- `JWT_EXPIRES_IN` takes precedence over `ACCESS_EXPIRES`.
- Never commit `.env` or real credentials.
- `ADMIN_EMAIL` and `ADMIN_PASS` appear in some local `.env` files but are **not read** by `src/app/configs/index.ts`.

### Swagger Enablement

Swagger is enabled by default when `NODE_ENV !== 'production'`. In production it is disabled unless `ENABLE_SWAGGER=true`.

---

## Database Documentation

### Provider

- **Database:** MongoDB
- **ORM:** Prisma 6
- **Datasource:** `env("DATABASE_URL")`
- **Schema file:** `prisma/schema/schema.prisma`

### Enums

| Enum | Values | Used By |
| --- | --- | --- |
| `ROLE` | `ADMIN`, `USER` | `User.role` |
| `GroupRole` | `ADMIN`, `MEMBER` | `GroupMember.role` |
| `MessageType` | `TEXT`, `SYSTEM` | `Message.type` |

### Models

#### User

| Field | Type | Constraints / Default |
| --- | --- | --- |
| `id` | String | Primary key, MongoDB ObjectId |
| `name` | String | Required |
| `email` | String | Required, unique |
| `password` | String | Required, bcrypt hash |
| `lastSeen` | DateTime | Optional |
| `createdAt` | DateTime | Defaults to now |
| `role` | ROLE | Defaults to `USER` |
| `groups` | Group[] | Relation `GroupCreator` |
| `memberships` | GroupMember[] | Relation `GroupMemberUser` |
| `messages` | Message[] | Relation `MessageSender` |

#### Group

| Field | Type | Constraints / Default |
| --- | --- | --- |
| `id` | String | Primary key, MongoDB ObjectId |
| `name` | String | Required |
| `inviteCode` | String | Required, unique |
| `createdBy` | String | ObjectId of creator |
| `createdAt` | DateTime | Defaults to now |
| `creator` | User | Relation `GroupCreator` |
| `members` | GroupMember[] | Relation `GroupMembership` |
| `messages` | Message[] | Relation `GroupMessages` |

#### GroupMember

| Field | Type | Constraints / Default |
| --- | --- | --- |
| `id` | String | Primary key, MongoDB ObjectId |
| `groupId` | String | ObjectId |
| `userId` | String | ObjectId |
| `role` | GroupRole | Defaults to `MEMBER` |
| `joinedAt` | DateTime | Defaults to now |
| `group` | Group | Relation `GroupMembership` |
| `user` | User | Relation `GroupMemberUser` |

Constraint: `@@unique([groupId, userId])`.

#### Message

| Field | Type | Constraints / Default |
| --- | --- | --- |
| `id` | String | Primary key, MongoDB ObjectId |
| `groupId` | String | ObjectId |
| `senderId` | String | ObjectId |
| `content` | String | Required |
| `type` | MessageType | Defaults to `TEXT` |
| `createdAt` | DateTime | Defaults to now |
| `group` | Group | Relation `GroupMessages` |
| `sender` | User | Relation `MessageSender` |

### ER Diagram

```mermaid
erDiagram
    User ||--o{ Group : creates
    User ||--o{ GroupMember : has
    Group ||--o{ GroupMember : contains
    Group ||--o{ Message : contains
    User ||--o{ Message : sends

    User {
        string id PK
        string name
        string email UK
        string password
        datetime lastSeen
        datetime createdAt
        string role
    }

    Group {
        string id PK
        string name
        string inviteCode UK
        string createdBy
        datetime createdAt
    }

    GroupMember {
        string id PK
        string groupId
        string userId
        string role
        datetime joinedAt
    }

    Message {
        string id PK
        string groupId
        string senderId
        string content
        string type
        datetime createdAt
    }
```

### Schema Notes

- MongoDB has no SQL migrations in this project; use `prisma db push` for schema synchronization.
- There are no explicit indexes beyond unique constraints (`User.email`, `Group.inviteCode`, and the compound `GroupMember(groupId, userId)`).
- The schema contains commented-out `RefreshToken`, `RateLimit`, and `Profile` models. They are **not active**.
- `src/app/middlewares/auth.ts` references `prisma.account`, and `src/app/utils/session.ts` references `prisma.refreshToken`. Neither model exists in the active schema, so `npm run check` currently fails. These are dead code paths for the current login flow, which issues tokens with `userId` only.

---

## Authentication and Authorization

### Registration

- Endpoint: `POST /api/auth/register` (public).
- Validation (`registerSchema`):
  - `name`: non-empty string.
  - `email`: valid email.
  - `role`: must be exactly `"USER"` (`z.literal(ROLE.USER)`).
  - `password`: at least 8 characters.
- The password is hashed with bcrypt.
- The created user is returned without the password.
- Duplicate email returns `409`.
- **Swagger mismatch:** the Swagger `RegisterRequest` schema does not list `role`, but the runtime validator requires it.

### Login

- Endpoint: `POST /api/auth/login` (public).
- Body: `{ "email": "...", "password": "..." }`.
- Unknown email and wrong password return the same `401 Invalid email or password`.
- A dummy bcrypt hash is compared when the user is not found to reduce timing differences.
- Response: `{ accessToken, user }`, where `user` excludes the password.
- The login controller does **not** set a cookie; clients receive the token in the response body.

### JWT

- Algorithm: `HS256`.
- Access token payload from login: `{ userId, email }`.
- Lifetime: `JWT_EXPIRES_IN` or `ACCESS_EXPIRES` (default `15m`).
- Verification failures return `401` (`Token expired, please try again` or `Invalid token`).
- There is no refresh-token endpoint and no token revocation for the `User` model, even though refresh-related configuration and an unused session helper exist.

### REST Authentication Middleware

`src/routes.ts` applies an authentication gate to everything under `/api`:

- `POST /api/auth/register` and `POST /api/auth/login` are public.
- All other `/api` requests require a valid token.

`auth()` in `src/app/middlewares/auth.ts`:

- Reads `Authorization: Bearer <token>` first, then falls back to the `access_token` cookie.
- Verifies the JWT.
- For tokens containing `userId` (the current login flow), loads the user and sets `req.user = { userId, accountId: user.id, email, role: 'USER' }`.
- Supports an optional roles argument (`auth('ADMIN')`), but no current route uses it.
- Contains a second branch for `accountId`-based tokens that queries `prisma.account`; that model is not in the active schema, so this branch is dead code and currently breaks type-checking.

> **Redundancy:** most module routes also call `auth()` individually in addition to the global `/api` gate. The token is therefore verified twice on those routes. This is harmless but unnecessary.

### Socket.IO Authentication

`src/app/modules/account/account.socket.ts`:

- Reads `socket.handshake.auth.token`.
- Accepts either a raw token or a `Bearer <token>` string.
- Verifies the JWT with the access-token secret.
- Uses `payload.userId` (or legacy `payload.accountId`).
- Stores `{ userId, email }` in `socket.data.user`.
- Rejects missing, invalid, or expired tokens before the connection is established.

### Server-Side Identity

- REST: `getAuthenticatedUserId(req)` reads `req.user` and ignores any client-supplied `userId` or `senderId`.
- Socket.IO: `getSocketUserId(socket)` reads `socket.data.user`.
- Handlers never trust `senderId` or `userId` from event payloads.

### Authorization

- **Account routes:** any authenticated user.
- **Group routes:** `requireGroupMember()` verifies an active `GroupMember` record for `:groupId`.
- **Admin routes:** `requireGroupMember('ADMIN')` additionally requires the group role `ADMIN`.
- **Socket.IO group actions:** `requireSocketGroupMember(socket, groupId, roles?)` performs the same checks.
- **Global user role (`ROLE.ADMIN` / `ROLE.USER`):** present in the schema, but no current route enforces it. Registration forces `USER`.

### Permission Matrix

| Action | Public | Authenticated | Group Member | Group Admin |
| --- | --- | --- | --- | --- |
| Register / login | Yes | — | — | — |
| Get own profile | No | Yes | — | — |
| Change own password | No | Yes | — | — |
| Create / list / join groups | No | Yes | — | — |
| Get group details | No | Yes | Yes | Yes |
| Get message history | No | Yes | Yes | Yes |
| Send messages / typing | No | Yes | Yes | Yes |
| Rename / delete group | No | Yes | No | Yes |
| Transfer admin / remove member | No | Yes | No | Yes |
| Leave group | No | Yes | Yes | Yes (not sole admin) |

---

## Module Documentation

### Account Module (`src/app/modules/account`)

Responsibilities:

- Register users with bcrypt-hashed passwords.
- Authenticate users and issue access tokens.
- Return the authenticated profile.
- Change the authenticated user's password.
- Provide Socket.IO handshake authentication helpers.
- Provide Swagger definitions for account endpoints.

Key files:

- `account.route.ts` — route wiring and validation.
- `account.controller.ts` — HTTP responses.
- `account.service.ts` — database and password logic.
- `account.validation.ts` — Zod schemas.
- `account.socket.ts` — handshake JWT middleware and `getSocketUserId`.
- `account.swagger.ts` — OpenAPI paths and schemas.
- `account.test.ts` — unit/integration tests with mocked Prisma and config.

### Group Module (`src/app/modules/group`)

Responsibilities:

- Create groups and assign the creator `ADMIN`.
- Generate unique invite codes.
- List the authenticated user's groups.
- Return group details and member lists.
- Join groups by invite code and create a `SYSTEM` join message.
- Rename and delete groups (admin only).
- Leave groups, with a sole-admin guard.
- Transfer admin ownership.
- Remove members (admin only), create a `SYSTEM` message, emit `member:removed`, and force the removed user's sockets out of the group room.
- Handle `group:join` and `group:leave` Socket.IO events.
- Provide Swagger definitions.

Key files:

- `group.route.ts`, `group.controller.ts`, `group.service.ts`, `group.validation.ts`, `group.socket.ts`, `group.swagger.ts`, `group.test.ts`.

### Message Module (`src/app/modules/message`)

Responsibilities:

- Persist `TEXT` messages.
- Return cursor-paginated group history.
- Create `SYSTEM` messages inside transactions for group events.
- Broadcast persisted messages through `message:new`.
- Validate message content and pagination parameters.
- Provide Swagger definitions.

Key files:

- `message.controller.ts`, `message.service.ts`, `message.validation.ts`, `message.socket.ts`, `message.swagger.ts`, `message.test.ts`.
- There is no `message.route.ts`; the history route is mounted from `group.route.ts`.

### Presence Module (`src/app/modules/presence`)

Responsibilities:

- Track multiple socket connections per user.
- Mark a user online on first connection and offline on last disconnect.
- Update `User.lastSeen` on connect and final disconnect.
- Broadcast `presence:update` to the user's groups.
- Handle `typing:start` and `typing:stop` and emit `typing:update`.

Key files:

- `presence.service.ts`, `presence.socket.ts`, `presence.validation.ts`, `presence.test.ts`.
- The connection store is an in-memory `Map<string, Set<string>>`; it is not shared across server instances.

### Shared Infrastructure

- `src/app/configs/index.ts` — Zod-validated environment configuration.
- `src/app/lib/prisma.ts` — single Prisma client.
- `src/app/lib/socket.ts` — Socket.IO server, auth middleware, handler registration.
- `src/app/lib/logger.ts` — pino logger.
- `src/app/middlewares/auth.ts` — REST JWT auth.
- `src/app/middlewares/group_role.ts` — group membership/role checks.
- `src/app/middlewares/request_validator.ts` — Zod body validation.
- `src/app/middlewares/global_error_handler.ts` — centralized error responses.
- `src/app/middlewares/not_found_api.ts` — 404 response.
- `src/app/utils/*` — errors, responses, JWT, password, identity, and currently unused helpers.
- `src/swaggerOptions.ts` — OpenAPI assembly.

---

## REST API Documentation

### Base URL

```text
http://localhost:5000
```

### Authentication Header

```http
Authorization: Bearer <accessToken>
```

The REST middleware also accepts an `access_token` cookie, but the current login endpoint does not set one.

### Success Response Envelope

All controller responses use `manageResponse`:

```json
{
  "success": true,
  "message": "Human-readable message",
  "data": {},
  "meta": null
}
```

### Error Response Envelope

The global error handler returns:

```json
{
  "success": false,
  "message": "Error message",
  "errorSources": [
    { "path": "field", "message": "Reason" }
  ],
  "stack": "Only outside production"
}
```

### Health

| Method | Path | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/` | Public | Health/status message |

### Account Endpoints

#### `POST /api/auth/register`

- Access: public.
- Body:

```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "role": "USER",
  "password": "StrongPass123"
}
```

- Success: `201` with the created user (password excluded).
- Errors: `400` validation, `409` duplicate email.

#### `POST /api/auth/login`

- Access: public.
- Body:

```json
{
  "email": "john@example.com",
  "password": "StrongPass123"
}
```

- Success: `200`:

```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "accessToken": "<jwt>",
    "user": {
      "id": "...",
      "name": "John Doe",
      "email": "john@example.com",
      "lastSeen": null,
      "createdAt": "..."
    }
  },
  "meta": null
}
```

- Errors: `400` validation, `401` invalid credentials.

#### `GET /api/auth/me`

- Access: authenticated.
- Success: `200` with `id`, `name`, `email`, `lastSeen`, `createdAt`.
- Errors: `401`.

#### `PATCH /api/auth/change-password`

- Access: authenticated.
- Body:

```json
{
  "currentPassword": "StrongPass123",
  "newPassword": "NewStrongPass456"
}
```

- Success: `200` with `data: null`.
- Errors: `400` validation, `401` unauthenticated or incorrect current password.

### Group Endpoints

#### `POST /api/groups`

- Access: authenticated.
- Body: `{ "name": "Backend Engineering" }`.
- Behavior: creates a group with a random 12-character hex invite code and creates an `ADMIN` `GroupMember` for the creator in a transaction.
- Success: `201` with the group.
- Errors: `400`, `401`.

#### `GET /api/groups`

- Access: authenticated.
- Success: `200` with the user's groups, including the user's `role` and `joinedAt`, ordered by `joinedAt` descending.
- Errors: `401`.

#### `GET /api/groups/:groupId`

- Access: authenticated group member.
- Success: `200` with group fields and `members` (`userId`, `role`, `joinedAt`), ordered by `joinedAt` ascending.
- Errors: `401`, `403` not a member, `404` group not found, `400` invalid ID format.

#### `POST /api/groups/join`

- Access: authenticated.
- Body: `{ "inviteCode": "a1b2c3d4e5f6" }`.
- Behavior: creates a `MEMBER` `GroupMember` and a `SYSTEM` message, then emits `message:new` if Socket.IO is initialized.
- Success: `200` with the group.
- Errors: `400`, `401`, `404` invalid invite code, `409` already a member.

#### `PATCH /api/groups/:groupId`

- Access: authenticated group admin.
- Body: `{ "name": "New name" }`.
- Success: `200` with the updated group.
- Errors: `400`, `401`, `403`, `404`.

#### `DELETE /api/groups/:groupId`

- Access: authenticated group admin.
- Behavior: in a transaction, deletes all messages, all memberships, then the group.
- Success: `200` with `data: null`.
- Errors: `400`, `401`, `403`, `404`.
- Note: no Socket.IO notification is emitted when a group is deleted.

#### `POST /api/groups/:groupId/leave`

- Access: authenticated group member.
- Behavior: removes the membership and creates a `SYSTEM` leave message, then emits `message:new`.
- Sole admin cannot leave; the admin must transfer the role or delete the group.
- Success: `200` with `data: null`.
- Errors: `400` sole admin, `401`, `403` not a member, `404`.
- Note: the socket is not forced out of the group room on leave; it may continue receiving room broadcasts until it disconnects or emits `group:leave`.

#### `PATCH /api/groups/:groupId/admin`

- Access: authenticated group admin.
- Body: `{ "userId": "<targetUserId>" }`.
- Behavior: promotes the target member to `ADMIN` and demotes the requester to `MEMBER` in a transaction.
- Success: `200` with `data: null`.
- Errors: `400` self-transfer, `401`, `403`, `404` target not a member.

#### `DELETE /api/groups/:groupId/members/:userId`

- Access: authenticated group admin.
- Behavior: removes a non-admin member, creates a `SYSTEM` message, emits `member:removed` to the group room and the target user's room, calls `socketsLeave(groupId)` for the target, then emits `message:new`.
- Cannot remove a group `ADMIN`.
- Success: `200` with `data: null`.
- Errors: `400` target is admin, `401`, `403`, `404` target not a member.

#### `GET /api/groups/:groupId/messages`

- Access: authenticated group member.
- Query parameters:
  - `cursor` — optional message ID for older messages.
  - `limit` — integer 1–100, default `20`.
- Behavior: returns messages ordered by `createdAt` descending, then `id` descending, including sender `{ id, name, email }`.
- Success: `200`:

```json
{
  "success": true,
  "message": "Messages retrieved successfully",
  "data": {
    "messages": [],
    "nextCursor": null,
    "hasMore": false
  },
  "meta": null
}
```

- Errors: `400` invalid query or invalid ID format, `401`, `403`.

### Endpoint Summary

| Method | Path | Access |
| --- | --- | --- |
| `POST` | `/api/auth/register` | Public |
| `POST` | `/api/auth/login` | Public |
| `GET` | `/api/auth/me` | Authenticated |
| `PATCH` | `/api/auth/change-password` | Authenticated |
| `POST` | `/api/groups` | Authenticated |
| `GET` | `/api/groups` | Authenticated |
| `POST` | `/api/groups/join` | Authenticated |
| `GET` | `/api/groups/:groupId` | Group member |
| `PATCH` | `/api/groups/:groupId` | Group admin |
| `DELETE` | `/api/groups/:groupId` | Group admin |
| `POST` | `/api/groups/:groupId/leave` | Group member |
| `PATCH` | `/api/groups/:groupId/admin` | Group admin |
| `DELETE` | `/api/groups/:groupId/members/:userId` | Group admin |
| `GET` | `/api/groups/:groupId/messages` | Group member |

Swagger UI: `GET /docs`.

---

## Socket.IO Documentation

### Connection

```ts
import { io } from 'socket.io-client';

const socket = io('http://localhost:5000', {
  auth: {
    token: '<accessToken>',
  },
  withCredentials: true,
});
```

The server accepts the token as a raw string or with a `Bearer ` prefix.

### Server Configuration

- CORS origins: same as the REST configuration.
- Allowed methods: `GET`, `POST`.
- `credentials: true`.
- `allowEIO3: true`.

### Connection Lifecycle

```mermaid
sequenceDiagram
    participant C as Client
    participant IO as Socket.IO
    participant P as PresenceService
    participant DB as MongoDB
    participant G as User's group rooms

    C->>IO: connect with auth.token
    IO->>IO: verify JWT
    IO->>IO: socket.join(userId)
    IO->>P: trackSocketConnect(userId, socketId)
    IO->>DB: update User.lastSeen
    alt first connection
        IO->>G: presence:update { isOnline: true }
    end
    C->>IO: group:join { groupId }
    IO->>IO: socket.join(groupId)
    Note over C,IO: messaging, typing
    C->>IO: disconnect
    IO->>P: trackSocketDisconnect(userId, socketId)
    alt last connection
        IO->>DB: update User.lastSeen
        IO->>G: presence:update { isOnline: false }
    end
```

### Rooms

| Room | Joined When | Purpose |
| --- | --- | --- |
| `userId` | Automatically on connection | Target a specific user (for example `member:removed`) |
| `groupId` | After a successful `group:join` | Group message, typing, and presence broadcasts |

### Acknowledgement Format

Client-to-server events accept an optional acknowledgement callback:

```json
{ "success": true, "data": {} }
```

```json
{ "success": false, "message": "You are not a member of this group" }
```

### Client-to-Server Events

| Event | Payload | Behavior |
| --- | --- | --- |
| `group:join` | `{ groupId: string }` | Validates payload and group membership, then joins the socket to the `groupId` room. Ack on success/failure. |
| `group:leave` | `{ groupId: string }` | Leaves the `groupId` room only. Database membership is unchanged. Ack on success/failure. |
| `message:send` | `{ groupId: string, content: string }` | Validates payload, membership, and content length (1–1000). Persists a `TEXT` message, broadcasts `message:new`, and acks with the created message. |
| `typing:start` | `{ groupId: string }` | Validates membership and emits `typing:update` with `isTyping: true` to other room members. |
| `typing:stop` | `{ groupId: string }` | Validates membership and emits `typing:update` with `isTyping: false` to other room members. |

There is **no** client-to-server `typing:update` handler. `typing:update` is a server-to-client broadcast.

### Server-to-Client Events

| Event | Target | Payload | When |
| --- | --- | --- | --- |
| `message:new` | `groupId` room | `{ message, sender }` | After a text or system message is persisted |
| `typing:update` | `groupId` room except sender | `{ groupId, userId, isTyping }` | On `typing:start` / `typing:stop` |
| `presence:update` | Every group room the user belongs to | `{ userId, isOnline, lastSeen }` | On first connection or final disconnect |
| `member:removed` | `groupId` room and the target user's room | `{ groupId, userId, message }` | After an admin removes a member |

### Event Notes

- `message:send` persists before broadcasting. If the database write fails, `message:new` is not emitted.
- `message:new` separates the message and sender: `{ message: { ...fields }, sender: { id, name, email } }`.
- The `message:send` acknowledgement returns `{ success: true, data: { message: createdMessage } }`, where `createdMessage` still includes its `sender`.
- A sender who has not joined the group room will not receive their own `message:new` broadcast, although the acknowledgement still returns the persisted message.
- `group:leave` does not remove database membership and does not emit a system message.
- Removing a member is the only flow that force-removes sockets from a group room.
- There is no automatic typing timeout; clients must emit `typing:stop`.
- There are no read receipts, direct messages, reactions, or message editing/deletion events.

---

## Business Logic

### Group Management

- **Create:** generates a 12-character hex invite code with `randomBytes(6)`, creates the group, and creates an `ADMIN` membership inside a transaction.
- **List:** returns only groups where the user has a `GroupMember` record.
- **Inspect:** requires membership; returns members without user profile details beyond `userId`.
- **Join:** looks up the group by unique invite code, rejects existing members, creates a `MEMBER` membership, and records a `SYSTEM` join message in a transaction.
- **Rename:** admin-only update of the group name.
- **Delete:** admin-only transaction deleting messages, memberships, then the group.
- **Leave:** member-only removal of the membership plus a `SYSTEM` leave message. A sole admin cannot leave.
- **Transfer admin:** admin-only promotion of a target member and demotion of the requester in a transaction.
- **Remove member:** admin-only removal of a non-admin member, `SYSTEM` message, `member:removed` event, forced socket room removal, and `message:new` broadcast.

### Messaging

- Text messages are stored as `Message` rows with `type = TEXT`.
- Content is trimmed and must be 1–1000 characters.
- Messages are always persisted before broadcast.
- History uses cursor pagination on message ID with `take = limit + 1` to determine `hasMore`.
- System messages use `type = SYSTEM` and a human-readable `content` such as `Alice joined the group`.

### Member Management

- Membership is the source of authorization for group endpoints and socket actions.
- Compound uniqueness prevents duplicate memberships.
- Admins cannot be removed through the remove-member endpoint.
- Admin transfer swaps the requester and target roles in one transaction.

### Typing Indicators

- `typing:start` and `typing:stop` require group membership.
- The server emits `typing:update` to other members of the group room (`socket.to(groupId)`), excluding the sender.
- There is no server-side debounce or timeout.

### Online Presence

- `PresenceService` maintains an in-memory map of `userId -> Set<socketId>`.
- The user is online while at least one socket is connected.
- On the first connection, `lastSeen` is updated and an online `presence:update` is broadcast to all groups the user belongs to.
- On the final disconnect, `lastSeen` is updated again and an offline `presence:update` is broadcast.
- Presence state is per-process and is lost on restart or when multiple instances run without shared storage.

---

## Validation and Error Handling

### Validation

- **REST body validation:** `RequestValidator(schema)` parses `req.body` with Zod before the controller runs.
- **Message query validation:** `getGroupMessagesQuerySchema.parse(req.query)` runs inside `MessageService`.
- **Socket payload validation:** handlers use `safeParse` and return `{ success: false, message }` through the acknowledgement callback.
- **Path parameters:** services check that `groupId` / `userId` are non-empty strings before querying.
- **Identity:** user IDs are taken only from verified authentication state.

### Zod Schemas

| Schema | Fields |
| --- | --- |
| `registerSchema` | `name`, `email`, `role: "USER"`, `password` (min 8) |
| `loginSchema` | `email`, `password` |
| `changePasswordSchema` | `currentPassword`, `newPassword` (min 8) |
| `createGroupSchema` | `name` |
| `joinGroupSchema` | `inviteCode` |
| `renameGroupSchema` | `name` |
| `transferAdminSchema` | `userId` |
| `messageContentSchema` | trimmed string, 1–1000 characters |
| `sendMessagePayloadSchema` | `groupId`, `content` |
| `getGroupMessagesQuerySchema` | `cursor?`, `limit` (1–100, default 20) |
| `groupRoomPayloadSchema` | `groupId` |
| `typingPayloadSchema` | `groupId` |

### Global Error Handler

`src/app/middlewares/global_error_handler.ts` maps:

| Condition | Status | Message |
| --- | --- | --- |
| `ZodError` | `400` | `Validation Error` with `errorSources` |
| `AppError` | `err.statusCode` | `err.message` |
| Multer error | `400` | Multer message |
| Prisma `P2002` | `409` | `Resource already exists` |
| Prisma `P2025` | `404` | `Resource not found` |
| Prisma `P2023` | `400` | `Invalid ID format` |
| Passport authentication error | `401` | `Authentication failed` |
| Malformed JSON body | `400` | `Invalid JSON body` |
| Other exposed client error with status < 500 | `err.status` | `err.message` |
| Anything else | `500` | `Something went wrong!` |

For `5xx` responses, the full error is logged. Outside production, the error message and stack are included in the response; in production, internals are hidden.

### HTTP Status Codes Used

- `200` — successful reads/updates/deletes.
- `201` — account and group creation.
- `400` — validation, malformed IDs, business rule violations, malformed JSON.
- `401` — missing/invalid/expired token, invalid credentials.
- `403` — not a group member or insufficient group role.
- `404` — missing resource, invalid invite code, unknown route.
- `409` — duplicate email, duplicate membership.
- `500` — unexpected server error.

### 404 Handling

Unknown routes return `404` JSON with `success: false` and a fixed message. This response does not use the standard success envelope.

---

## Testing

### Test Stack

- **Vitest 5** (`npm test`, `npm run test:watch`).
- **Supertest** for HTTP route tests.
- Tests are discovered from `src/**/*.test.ts`; `dist/**` and `node_modules/**` are excluded in `vitest.config.ts`.
- Prisma and configuration are mocked in tests; no live MongoDB is required.

### Current Test Files

| File | Coverage |
| --- | --- |
| `src/app/modules/account/account.test.ts` | Login success/failure, validation, `/me`, change password, bcrypt helper, Socket.IO handshake auth, REST auth gate, server-side identity |
| `src/app/modules/group/group.test.ts` | Group creation, non-member rejection, admin-only rename, join with system message and `message:new`, sole-admin leave rejection, member removal with `socketsLeave`, `group:join`/`group:leave` socket handlers |
| `src/app/modules/message/message.test.ts` | Pagination and `nextCursor`, Prisma `P2023` mapping, socket message validation, persist-before-broadcast, database failure behavior |
| `src/app/modules/presence/presence.test.ts` | Multi-connection tracking, typing broadcasts, disconnect handling |

### Last Executed Results

At the time this README was written:

```text
npm test
Test Files  4 passed (4)
Tests       33 passed (33)
```

```text
npm run check
src/app/middlewares/auth.ts(55,36): error TS2339: Property 'account' does not exist ...
src/app/utils/session.ts(39,16): error TS2339: Property 'refreshToken' does not exist ...
```

```text
npm run lint
src/app/modules/account/account.service.ts
  14:33  error  Insert `·`  prettier/prettier
```

`npm run build` uses the same TypeScript compiler and is expected to fail while the type errors above remain.

### Coverage Gaps

- No live MongoDB integration tests.
- No live Socket.IO server integration tests (handlers are invoked directly with mocks).
- No tests for real Prisma transactions or replica-set behavior.
- No tests for group delete, rename success, transfer admin success, leave success, or join conflict paths beyond the covered cases.
- No registration endpoint success test.
- No rate-limiting tests (rate limiting is not implemented).
- No configuration parsing tests.
- No broad global-error-handler test matrix.
- No coverage threshold or coverage reporting configured.
- No CI pipeline configuration in the repository.

### Adding Tests

- Place tests beside the module as `<module>.test.ts`.
- Mock `../../lib/prisma.js` and `../../configs/index.js` following existing patterns.
- Use Supertest for REST behavior and direct handler invocation for Socket.IO handlers.
- Cover success, validation, authorization, and failure paths.

---

## Security Guidelines

### Existing Controls

- Passwords are hashed with bcrypt (default cost 12, cost 4 in tests).
- JWT tokens use HS256 with a secret enforced to be at least 32 characters.
- REST routes are protected by a global `/api` authentication gate.
- Socket.IO connections are authenticated during the handshake.
- Group membership and admin roles are enforced by middleware for REST and Socket.IO.
- User identity is always derived from the verified token, never from client payloads.
- Password fields are excluded from responses.
- Login uses a dummy bcrypt comparison for unknown emails.
- Helmet sets security headers.
- CORS is restricted to configured origins with credentials.
- Request bodies are limited to `1mb`.
- Zod validates external input.
- Prisma `P2002`, `P2025`, and `P2023` are mapped to safe client errors.
- Production hides internal error details and stack traces.
- `.env` is git-ignored.

### Known Security Gaps and Risks

1. **No rate limiting** on `/api/auth/register` or `/api/auth/login`, despite `express-rate-limit` being installed and referenced in comments. Brute-force and registration abuse are possible.
2. **In-memory presence** does not work correctly across multiple server instances and is lost on restart.
3. **Cookie authentication without CSRF protection:** the REST middleware accepts an `access_token` cookie. The current login flow does not set it, but if a client or future code sets it, state-changing requests would need CSRF protection. `sameSite: 'lax'` reduces but does not eliminate risk.
4. **Dead auth branch:** `auth()` queries `prisma.account`, which does not exist. This currently breaks type-checking and could cause runtime errors if an `accountId` token is presented.
5. **No token revocation:** changing a password does not invalidate existing JWTs. There is no refresh-token rotation endpoint for the active `User` model.
6. **Stale `.env.example`:** the example secret is too short and omits several supported variables, causing startup failure if copied unchanged.
7. **Incompatible Docker Compose:** the compose file starts PostgreSQL, not MongoDB.
8. **Group leave does not remove the socket from the room.** A user who leaves the database membership can continue receiving room broadcasts until the socket disconnects or leaves the room.
9. **Group delete emits no socket event** and does not force sockets out of the room.
10. **Message content is stored as plain text.** Clients must escape/sanitize it when rendering; the server does not strip HTML.
11. **Invite codes** are 12 hex characters. They are unique but short enough that leaked codes should be treated as secrets.
12. **Unused dependencies and helpers** (`passport*`, `pg`, `pg-boss`, `express-rate-limit`, Cloudinary, Nodemailer, OTP/session helpers) increase attack surface and maintenance cost.
13. **No account lockout, audit log, or security event logging.**
14. **No refresh-token or email-verification flow**, even though configuration and unused helpers exist.

### Recommendations

- Add rate limiting to authentication endpoints.
- Remove or repair dead `Account` / `RefreshToken` code paths.
- Implement refresh-token rotation and revocation, or delete the unused session helpers and related configuration.
- Add CSRF protection if cookie-based authentication is enabled.
- Force sockets to leave group rooms on leave and group deletion.
- Move presence to a shared store such as Redis for multi-instance deployments.
- Add integration tests against a MongoDB replica set and a live Socket.IO server.
- Align `.env.example` and Docker Compose with the actual MongoDB runtime.
- Remove unused dependencies or implement the features they were intended for.
- Add request logging and security monitoring.

---

## Development Guidelines

### Architecture Rules

- Follow the modular structure: `route -> validation -> controller -> service -> Prisma`.
- Keep controllers thin; put business logic in services.
- Use `RequestValidator` with Zod for REST bodies.
- Use `safeParse` with explicit acknowledgement errors for Socket.IO payloads.
- Use `AppError` for expected failures.
- Wrap async controllers with `catchAsync`.
- Use `manageResponse` for REST success responses.
- Use the shared Prisma singleton from `src/app/lib/prisma.ts`; never create another client.
- Reuse `auth()`, `requireGroupMember()`, and `requireSocketGroupMember()`.
- Never trust client-provided user IDs.

### TypeScript and ESM

- Strict mode is enabled.
- Use explicit types; avoid `any`.
- Imports use ESM with `.js` extensions in TypeScript source.
- Target is ES2023; module resolution is NodeNext.

### Database

- MongoDB transactions require a replica set.
- Use `prisma.$transaction` for multi-step critical operations.
- Do not change the schema without migration/sync planning and approval.
- Add indexes deliberately for new query patterns.

### Naming and Files

- Modules live under `src/app/modules/<module>/`.
- File suffixes: `.route.ts`, `.controller.ts`, `.service.ts`, `.validation.ts`, `.swagger.ts`, `.socket.ts`, `.test.ts`.
- Validation schemas are the source of request types.

### Swagger

- Add or update `<module>.swagger.ts` when changing endpoints.
- Register new paths and schemas in `src/swaggerOptions.ts`.
- Keep Swagger synchronized with runtime validation (the register `role` field is currently missing from Swagger).

### Testing

- Add tests for every new endpoint and Socket.IO event.
- Cover success, validation, authorization, and failure paths.
- Never claim tests passed without executing them.

### Git Hygiene

- Never commit `.env` or secrets.
- Keep changes scoped to the task.
- Do not refactor unrelated modules.

---

## AI Agent Instructions

Future AI agents working on this repository **must** follow these rules.

### Must Do

- Read `AGENTS.md`, `.expflow/config.json`, and the relevant `.expflow/context/*` documents before changing code.
- Inspect the actual source before assuming behavior.
- Use `/propose` before implementing a new feature.
- Implement only after explicit approval with `/apply <change-id>`.
- Run `/verify` before declaring work complete.
- Run `/sync` after modules, routes, or schemas change.
- Follow the existing modular architecture and naming conventions.
- Reuse existing services, middleware, utilities, and validation patterns.
- Preserve authentication, authorization, validation, and security behavior.
- Add tests for new behavior.
- Keep Swagger documentation synchronized with endpoints.
- Clearly distinguish implemented, tested, untested, pending, and broken features.
- Report discrepancies between stale documentation and source code.

### Must Not Do

- Do not implement before an approved proposal.
- Do not change API contracts or the database schema without approval.
- Do not introduce unnecessary dependencies.
- Do not duplicate existing business logic or infrastructure.
- Do not trust client-provided `userId`, `senderId`, or role values.
- Do not expose secrets, credentials, or `.env` contents.
- Do not modify unrelated files.
- Do not refactor unrelated modules.
- Do not claim tests passed without running them.
- Do not claim verification passed; verification is a separate workflow.
- Do not archive a change automatically.

### Source-of-Truth Rule

When documentation and source disagree, inspect the source and report the discrepancy. Do not silently follow stale documentation.

Known stale references:

- `.expflow/context/project.md` says PostgreSQL, profiles, rate limiting, queues, and email. The active runtime uses MongoDB and does not implement profiles, queues, rate limiting, or email routes.
- `.expflow/context/architecture.md` references `rate_limiter.ts`, `tests/routes/`, and queue/storage modules that are not present.
- `docs/audit/PROJECT_AUDIT.md` predates the current test suite, the `socketsLeave` fix, `P2023` handling, and the `start` script.
- `docs/project.docs.md` describes the intended feature set but does not capture the current type-check and lint failures.

---

## Project Status

### Implemented and Tested (with mocked Prisma/config)

- Account login, current profile, change password.
- bcrypt hashing and comparison.
- REST JWT authentication gate.
- Socket.IO handshake authentication.
- Server-side identity enforcement.
- Group creation, non-member rejection, admin-only rename.
- Group join with system message and `message:new`.
- Sole-admin leave guard.
- Member removal with `socketsLeave`.
- `group:join` / `group:leave` socket handlers.
- Message pagination and `P2023` mapping.
- Message socket validation, persist-before-broadcast, and database failure handling.
- Multi-connection presence tracking.
- Typing broadcasts.

### Implemented but Not Integration-Verified

- All REST endpoints against a live MongoDB replica set.
- All Socket.IO flows against a live Socket.IO server.
- Prisma transactions for group create/join/delete/leave/transfer/remove.
- System message creation and broadcast.
- Presence `lastSeen` persistence and `presence:update` delivery.
- Swagger UI rendering.

### Broken or Failing

- `npm run check` fails:
  - `src/app/middlewares/auth.ts` references `prisma.account`.
  - `src/app/utils/session.ts` references `prisma.refreshToken`.
- `npm run lint` fails with one Prettier error in `src/app/modules/account/account.service.ts`.
- `npm run build` is blocked by the same TypeScript errors.
- `.env.example` contains a too-short `JWT_SECRET` and omits supported variables; copying it unchanged prevents startup.
- `docker-compose.yml` provisions PostgreSQL, which is incompatible with the MongoDB schema.
- Swagger `RegisterRequest` omits the required `role` field.
- The `Account` / `RefreshToken` branches are dead code and break type-checking.

### Partially Implemented / Known Behavioral Gaps

- No rate limiting on auth endpoints.
- No refresh-token endpoint or token revocation for `User`.
- In-memory presence only; not multi-instance safe.
- Leaving a group does not force the socket out of the group room.
- Deleting a group does not notify or remove sockets from the room.
- No typing auto-stop timeout.
- No read receipts, direct messages, reactions, edits, or deletions.
- No profile, avatar, email verification, password reset, or social login routes.
- No request-level audit logging.
- No CI configuration.

### Unused Boilerplate

- `src/app/utils/auth_cookie.ts`
- `src/app/utils/session.ts`
- `src/app/utils/otp.ts`
- `src/app/utils/mail_sender.ts`
- `src/app/utils/cloudinary.ts`
- `src/app/middlewares/uploader.ts`
- Dependencies: `passport`, `passport-facebook`, `passport-github`, `passport-google-oauth20`, `passport-oauth1`, `passport-oauth2`, `pg`, `pg-boss`, `express-rate-limit`, `nodemailer`, `cloudinary`, `multer`.

---

## Development Roadmap

Prioritized improvements:

1. **Restore type-checking and build**
   - Remove or repair the dead `prisma.account` branch in `auth.ts`.
   - Remove or implement the unused `session.ts` / `prisma.refreshToken` path.
2. **Fix lint and formatting**
   - Resolve the Prettier error in `account.service.ts`.
   - Run `npm run lint` and `npm run format` cleanly.
3. **Align configuration and deployment**
   - Fix `.env.example` to use a valid 32+ character secret and list supported variables.
   - Replace the PostgreSQL Docker Compose service with MongoDB or document an Atlas-only setup.
4. **Add authentication rate limiting**
   - Apply `express-rate-limit` to register and login.
5. **Add live integration tests**
   - MongoDB replica set for transactions.
   - Live Socket.IO server for rooms, broadcasts, and presence.
6. **Implement or remove refresh-token support**
   - Add rotation, revocation, and logout endpoints, or delete the unused session helpers and configuration.
7. **Harden room lifecycle**
   - Force `socketsLeave` on group leave.
   - Notify and clean up rooms on group deletion.
8. **Make presence distributed**
   - Use Redis or another shared store for multi-instance deployments.
9. **Synchronize Swagger**
   - Add the required `role` field to `RegisterRequest`.
   - Document all current error responses.
10. **Clean up unused dependencies and boilerplate**
    - Remove or implement passport, pg, pg-boss, upload, email, and OTP code.
11. **Add CI**
    - Run `npm ci`, `npm run check`, `npm run lint`, and `npm test` on every push.
12. **Add operational hardening**
    - Request logging, health/readiness checks, metrics, and security monitoring.

---

## Troubleshooting

### Server exits with `Invalid environment variables`

- Ensure `DATABASE_URL` is a valid URL.
- Ensure `JWT_SECRET` or `ACCESS_TOKEN` is present and at least 32 characters.
- The committed `.env.example` secret is too short; replace it.

### Prisma transaction errors

- MongoDB transactions require a replica set.
- Use MongoDB Atlas or configure a local replica set.
- A standalone `mongod` will fail on transactional group operations.

### `Property 'account' does not exist` or `Property 'refreshToken' does not exist`

- These are known type errors from dead code paths.
- `prisma.account` is referenced in `src/app/middlewares/auth.ts`.
- `prisma.refreshToken` is referenced in `src/app/utils/session.ts`.
- The active schema does not define these models.

### `npm start` fails

- Run `npm run build` first.
- The build currently fails because of the type errors above, so fix those before starting from `dist/`.

### Cannot connect to MongoDB

- Verify the connection string, credentials, and network access.
- For Atlas, allow your IP address.
- Ensure the cluster supports transactions (replica set).

### Socket.IO connection is rejected

- Provide `auth.token` in the client connection options.
- Ensure the token is a valid, unexpired access token signed with the configured secret.
- A missing token returns `Authentication token missing`.
- An invalid or expired token returns an authentication error.

### `403 You are not a member of this group`

- The authenticated user has no `GroupMember` record for the group.
- Join the group first with `POST /api/groups/join`.

### `400 Invalid ID format`

- A path or body ID is not a valid MongoDB ObjectId.
- Use the 24-character hexadecimal IDs returned by the API.

### `409 Resource already exists`

- Registration: the email is already in use.
- Join: the user is already a member of the group.

### CORS errors

- Set `CORS_ORIGINS` to the exact allowed origin(s), comma-separated.
- If `CORS_ORIGINS` is unset, set `FRONT_END_URL` or `CLIENT_URL`.
- Credentials are enabled, so wildcard origins are not appropriate.

### Swagger UI is not available

- In production, Swagger is disabled unless `ENABLE_SWAGGER=true`.
- In development, visit `/docs`.
- Verify `DEVELOPMENT_BASE_URL` / `PRODUCTION_BASE_URL` if the server list is wrong.

### Docker Compose starts the wrong database

- The current compose file starts PostgreSQL.
- The application requires MongoDB. Use Atlas or add a MongoDB service and update `DATABASE_URL`.

### Tests pass but the app fails to start

- Tests mock configuration and Prisma.
- Run `npm run check` and start the app with a real `.env` and MongoDB connection.

---

## Reference Documents

- `docs/project.docs.md` — original feature documentation (partially stale).
- `docs/audit/PROJECT_AUDIT.md` — read-only audit (partially stale; see Project Status).
- `docs/audit/PENDING_WORK.md` — prioritized pending work list (partially stale).
- `docs/milestones/` — milestone and issue specifications.
- `.expflow/context/` — ExpFlow context documents (documentation only; may be stale).
- `.expflow/rules/backend.md` — backend engineering rules.
- `AGENTS.md` — agent workflow rules.

---

## License

`package.json` declares `ISC`.

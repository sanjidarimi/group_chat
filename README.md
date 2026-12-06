# Real-Time Group Chat Backend

A real-time group chat backend built with **Node.js, Express 5, TypeScript (ESM), Socket.IO, Prisma 6, and MongoDB**.

Users can register and log in with JWT authentication, create or join groups via invite codes, manage group roles, send persisted real-time messages, see typing indicators, and track multi-device online presence.

> **Note on documentation:** This README reflects the current source code (`src/`, `prisma/schema/schema.prisma`, and `package.json`). Some older files in `docs/` and `.expflow/context/` may be out of date—when in doubt, trust the source code and this guide.

---

## Table of Contents

- [Key Features](#key-features)
- [Tech Stack](#tech-stack)
- [Quick Start](#quick-start)
- [Environment Variables](#environment-variables)
- [Architecture & Project Structure](#architecture--project-structure)
- [Database Schema](#database-schema)
- [Authentication & Permissions](#authentication--permissions)
- [REST API Reference](#rest-api-reference)
- [Socket.IO Events](#socketio-events)
- [Testing & Scripts](#testing--scripts)
- [Known Issues & Roadmap](#known-issues--roadmap)
- [Troubleshooting](#troubleshooting)
- [Development & AI Agent Guidelines](#development--ai-agent-guidelines)
- [Reference Documents & License](#reference-documents--license)

---

## Key Features

- **Account & Auth:** User registration, login, profile lookup, and password changes using `bcrypt` hashing and HS256 JWT tokens.
- **Group Management:** Create groups with unique invite codes, join via invite code, rename/delete groups, leave groups, remove members, and transfer `ADMIN` ownership.
- **Role-Based Access:** Enforces group membership and `ADMIN` / `MEMBER` roles on both REST routes and Socket.IO events.
- **Real-Time Messaging:** Room-scoped messaging (`message:send` → `message:new`) where every message is saved to MongoDB before being broadcast.
- **System Events & History:** Automatic `SYSTEM` messages for joins, leaves, and removals, plus cursor-based message pagination (newest first).
- **Live Presence & Typing:** Multi-connection online/offline tracking (`lastSeen` persisted) and real-time typing indicators (`typing:start` / `typing:stop`).
- **API Docs & Logging:** Interactive Swagger UI at `/docs`, structured logging with `pino`, and graceful server shutdown.

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| **Runtime** | Node.js `>=22.12.0` |
| **Language** | TypeScript 5.9 (ESM, `"type": "module"`) |
| **HTTP Framework** | Express 5 |
| **Real-Time** | Socket.IO 4.8 |
| **Database & ORM** | MongoDB + Prisma 6 |
| **Validation** | Zod 4 |
| **Auth & Security** | `jsonwebtoken` (HS256), `bcrypt`, `helmet`, `cors` |
| **API Docs** | `swagger-jsdoc`, `swagger-ui-express` |
| **Logging** | `pino`, `pino-pretty` |
| **Testing & Tooling** | Vitest 5, Supertest, ESLint, Prettier, `tsx` |

---

## Quick Start

### Prerequisites

- **Node.js `>=22.12.0`** and **npm**
- **MongoDB Replica Set** (required by Prisma for multi-step transactions):
  - **MongoDB Atlas** works out of the box.
  - A standalone local `mongod` instance will fail on transactional operations unless configured as a replica set.

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

```bash
cp .env.example .env
```

Edit `.env` and set a valid `DATABASE_URL` and a JWT secret of **at least 32 characters**.

> **Important:** The committed `.env.example` currently has a `JWT_SECRET` shorter than 32 characters. If you copy it without changing the secret, the server will exit on startup. Generate a strong secret with:
> ```bash
> openssl rand -hex 32
> ```

### 3. Set up Prisma & MongoDB

```bash
npx prisma generate
npx prisma db push
```

> Use `prisma db push` for MongoDB. The `db:migrate` and `db:deploy` npm scripts are for SQL databases and are not used with this schema.

### 4. Run the server

```bash
# Development mode (hot reload)
npm run dev
```

The server runs on `http://localhost:5000` (or your configured `PORT`), and Swagger UI is available at `http://localhost:5000/docs` when enabled.

### Docker Note

The repository includes a multi-stage `Dockerfile` for production builds (`node dist/server.js`). However, `docker-compose.yml` currently defines a **PostgreSQL 16** service, which is incompatible with the MongoDB schema. Use MongoDB Atlas or update `docker-compose.yml` to run MongoDB before using Docker Compose.

---

## Environment Variables

All environment variables are validated at startup in `src/app/configs/index.ts` using Zod. Invalid or missing required values will print an error and exit with code `1`.

### Core & Required

| Variable | Required | Default | Description |
| --- | --- | --- | --- |
| `DATABASE_URL` | **Yes** | — | MongoDB connection string (must be a valid URL) |
| `JWT_SECRET` | Conditional | — | Access-token secret (min 32 chars) |
| `ACCESS_TOKEN` | Conditional | — | Alternative access-token secret (min 32 chars; takes precedence over `JWT_SECRET`) |
| `NODE_ENV` | No | `development` | `development`, `production`, or `test` |
| `PORT` | No | `5000` | HTTP server port |

> **Secret rule:** At least one of `JWT_SECRET` or `ACCESS_TOKEN` must be set and be at least 32 characters long.

### Auth, CORS & Server

| Variable | Default | Description |
| --- | --- | --- |
| `JWT_EXPIRES_IN` | — | Access-token lifetime; overrides `ACCESS_EXPIRES` |
| `ACCESS_EXPIRES` | `15m` | Default access-token lifetime |
| `BCRYPT_SALT_ROUNDS` | `12` (`4` in test) | bcrypt hashing cost (4–16) |
| `CORS_ORIGINS` | Frontend URL | Comma-separated list of allowed CORS origins |
| `CLIENT_URL` | — | Frontend URL used for CORS when `CORS_ORIGINS` is unset |
| `FRONT_END_URL` | `CLIENT_URL` or `http://localhost:3000` | Fallback frontend URL for CORS and links |
| `TRUST_PROXY` | `0` | Number of reverse proxies in front of the app |
| `ENABLE_SWAGGER` | `true` (outside production) | Set `true` or `false` to toggle `/docs` |
| `DEVELOPMENT_BASE_URL` | `http://localhost:5000` | Swagger development server URL |
| `PRODUCTION_BASE_URL` | `""` | Swagger production server URL |

### Unused / Config-Only Variables

These variables are parsed by config (or exist for unused helpers) and are not active in the current runtime flows:
- **Refresh / Reset:** `REFRESH_EXPIRES_DAYS` (`30`), `VERIFIED_TOKEN`, `RESET_SECRET`, `RESET_EXPIRES` (`15m`)
- **Email (Nodemailer):** `APP_USER_EMAIL`, `APP_PASSWORD`, `MAIL_FROM`
- **Uploads (Cloudinary):** `CLOUD_NAME`, `CLOUD_API_KEY`, `CLOUD_API_SECRET`

---

## Architecture & Project Structure

The codebase follows a clean modular Express pattern:

```text
route -> validation (Zod) -> controller -> service -> Prisma -> MongoDB
```

- **Routes** wire middleware and controllers.
- **Controllers** handle HTTP req/res formatting via `catchAsync` and `manageResponse`.
- **Services** own all business logic and database queries/transactions.
- **Socket handlers** (`*.socket.ts`) live alongside their domain modules and call the same services.

```mermaid
flowchart LR
    Client[Web / Mobile Client]

    subgraph HTTP["HTTP / REST (Express 5)"]
        App[App & Security Middleware]
        Gate["/api Auth Gate"]
        Routes[Module Routers -> Controllers -> Services]
        Swagger["Swagger UI (/docs)"]
    end

    subgraph Realtime["Socket.IO"]
        IO[Socket.IO Server]
        SocketAuth[Handshake JWT Auth]
        Handlers[Group, Message & Presence Handlers]
    end

    subgraph Data["Persistence"]
        Prisma[Prisma Client Singleton]
        Mongo[(MongoDB Replica Set)]
    end

    Client -->|REST| App
    Client <-->|WebSocket| IO
    App --> Swagger
    App --> Gate --> Routes --> Prisma --> Mongo
    IO --> SocketAuth --> Handlers --> Prisma
```

### Folder Layout

```text
.
├── prisma/schema/schema.prisma   # MongoDB Prisma schema
├── src/
│   ├── app.ts                    # Express app setup (Helmet, CORS, Swagger, error handlers)
│   ├── server.ts                 # Entrypoint: Prisma connect, HTTP + Socket.IO, graceful shutdown
│   ├── routes.ts                 # Global /api auth gate and module route mounting
│   ├── swaggerOptions.ts         # OpenAPI spec builder
│   └── app/
│       ├── configs/index.ts      # Zod-validated env config
│       ├── errors/zodError.ts    # Zod error formatter
│       ├── lib/                  # Singletons: prisma.ts, socket.ts, logger.ts
│       ├── middlewares/          # auth.ts, group_role.ts, request_validator.ts, error & 404 handlers
│       ├── modules/
│       │   ├── account/          # Register, login, profile, password, socket auth
│       │   ├── group/            # Group CRUD, invite join, leave, roles, member removal
│       │   ├── message/          # Text & system messages, cursor pagination, message:send
│       │   └── presence/         # Multi-socket online tracking & typing indicators
│       ├── types/                # Express & error type augmentations
│       └── utils/                # app_error, catch_async, manage_response, JWT, password, identity
├── docs/                         # Audit reports, milestones, and legacy docs
└── .expflow/                     # ExpFlow project context, rules, and proposals
```

---

## Database Schema

Defined in `prisma/schema/schema.prisma` for **MongoDB**:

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

### Active Models & Enums

- **`User`**: `id`, `name`, `email` (unique), `password` (bcrypt hash), `lastSeen`, `createdAt`, `role` (`ROLE`: `ADMIN` | `USER`, defaults to `USER`).
- **`Group`**: `id`, `name`, `inviteCode` (unique 12-char hex), `createdBy`, `createdAt`.
- **`GroupMember`**: `id`, `groupId`, `userId`, `role` (`GroupRole`: `ADMIN` | `MEMBER`), `joinedAt`. Unique constraint on `(groupId, userId)`.
- **`Message`**: `id`, `groupId`, `senderId`, `content`, `type` (`MessageType`: `TEXT` | `SYSTEM`), `createdAt`.

> Commented-out models (`RefreshToken`, `RateLimit`, `Profile`) exist in the schema file but are **not active**.

---

## Authentication & Permissions

### How Authentication Works

- **REST API:** All routes under `/api` pass through a global JWT gate in `src/routes.ts` (except `POST /api/auth/register` and `POST /api/auth/login`).
  - Pass the token via header: `Authorization: Bearer <accessToken>`
  - The middleware also checks an `access_token` cookie as a fallback, though the login endpoint returns the token in the JSON body and does not set a cookie.
- **Socket.IO:** Clients must pass the JWT in `socket.handshake.auth.token` (raw token or `Bearer <token>`). Invalid or expired tokens are rejected before the connection opens.
- **Server-Side Identity:** User IDs are always read from the verified JWT (`getAuthenticatedUserId` / `getSocketUserId`). Client-supplied `userId` or `senderId` fields are ignored.

### Permission Matrix

| Action | Public | Authenticated User | Group Member | Group Admin |
| --- | :---: | :---: | :---: | :---: |
| Register / Login | Yes | — | — | — |
| Get own profile / Change password | No | Yes | — | — |
| Create / List / Join groups | No | Yes | — | — |
| View group details / Message history | No | Yes | Yes | Yes |
| Send messages / Typing indicators | No | Yes | Yes | Yes |
| Leave group | No | Yes | Yes | Yes *(not sole admin)* |
| Rename / Delete group | No | Yes | No | Yes |
| Transfer admin / Remove member | No | Yes | No | Yes |

---

## REST API Reference

**Base URL:** `http://localhost:5000` | **Interactive Docs:** `GET /docs`

### Standard Response Format

**Success:**
```json
{
  "success": true,
  "message": "Human-readable message",
  "data": {},
  "meta": null
}
```

**Error:**
```json
{
  "success": false,
  "message": "Error message",
  "errorSources": [{ "path": "field", "message": "Reason" }],
  "stack": "Only included outside production"
}
```

### Endpoint Summary

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/` | Public | Health check |
| `POST` | `/api/auth/register` | Public | Register a new user |
| `POST` | `/api/auth/login` | Public | Log in and receive a JWT |
| `GET` | `/api/auth/me` | Authenticated | Get current user profile |
| `PATCH` | `/api/auth/change-password` | Authenticated | Change current user password |
| `POST` | `/api/groups` | Authenticated | Create a new group |
| `GET` | `/api/groups` | Authenticated | List groups the user belongs to |
| `POST` | `/api/groups/join` | Authenticated | Join a group using an invite code |
| `GET` | `/api/groups/:groupId` | Group Member | Get group details & member list |
| `PATCH` | `/api/groups/:groupId` | Group Admin | Rename a group |
| `DELETE` | `/api/groups/:groupId` | Group Admin | Delete a group and its messages |
| `POST` | `/api/groups/:groupId/leave` | Group Member | Leave a group |
| `PATCH` | `/api/groups/:groupId/admin` | Group Admin | Transfer `ADMIN` role to another member |
| `DELETE` | `/api/groups/:groupId/members/:userId` | Group Admin | Remove a non-admin member |
| `GET` | `/api/groups/:groupId/messages` | Group Member | Get paginated message history |

### Account Endpoints

- **`POST /api/auth/register`**
  - Body: `{ "name": "John Doe", "email": "john@example.com", "role": "USER", "password": "StrongPass123" }` (`password` min 8 chars, `role` must be `"USER"`).
  - Returns `201` with created user (password excluded). `409` if email already exists.
- **`POST /api/auth/login`**
  - Body: `{ "email": "john@example.com", "password": "StrongPass123" }`
  - Returns `200` with `{ accessToken, user }`. Returns `401 Invalid email or password` for unknown emails or wrong passwords.
- **`GET /api/auth/me`**
  - Returns `200` with `{ id, name, email, lastSeen, createdAt }`.
- **`PATCH /api/auth/change-password`**
  - Body: `{ "currentPassword": "...", "newPassword": "..." }` (`newPassword` min 8 chars).
  - Returns `200` with `data: null`. Returns `401` if `currentPassword` is wrong.

### Group & Message Endpoints

- **`POST /api/groups`** — Body: `{ "name": "Backend Engineering" }`. Creates the group with a 12-char hex `inviteCode` and makes the creator `ADMIN`. Returns `201`.
- **`GET /api/groups`** — Returns the user's groups with their `role` and `joinedAt`, ordered by `joinedAt` descending.
- **`POST /api/groups/join`** — Body: `{ "inviteCode": "a1b2c3d4e5f6" }`. Adds user as `MEMBER`, records a `SYSTEM` message, and emits `message:new`. Returns `404` if code is invalid, `409` if already a member.
- **`GET /api/groups/:groupId`** — Returns group info and `members` (`userId`, `role`, `joinedAt`).
- **`PATCH /api/groups/:groupId`** — Body: `{ "name": "New Name" }`. Admin only.
- **`DELETE /api/groups/:groupId`** — Admin only. Transactionally deletes all messages, memberships, and the group. *(Does not emit a socket event.)*
- **`POST /api/groups/:groupId/leave`** — Removes membership and emits a `SYSTEM` leave message. Sole admins cannot leave (must transfer admin or delete the group).
- **`PATCH /api/groups/:groupId/admin`** — Body: `{ "userId": "<targetUserId>" }`. Promotes target to `ADMIN` and demotes requester to `MEMBER` in a transaction.
- **`DELETE /api/groups/:groupId/members/:userId`** — Admin only. Removes a non-admin member, creates a `SYSTEM` message, emits `member:removed`, forces the target's sockets out of the room (`socketsLeave`), and emits `message:new`.
- **`GET /api/groups/:groupId/messages`** — Query: `cursor` (optional message ID) and `limit` (1–100, default `20`). Returns `{ messages, nextCursor, hasMore }` ordered newest-first (`createdAt` desc, `id` desc).

---

## Socket.IO Events

### Connecting

```ts
import { io } from 'socket.io-client';

const socket = io('http://localhost:5000', {
  auth: {
    token: '<accessToken>', // Raw JWT or "Bearer <accessToken>"
  },
  withCredentials: true,
});
```

On connection, the server joins the socket to a personal room (`userId`), tracks the connection in `PresenceService`, updates `User.lastSeen`, and broadcasts `presence:update` to the user's groups if this is their first active socket.

### Acknowledgement Format

All client-to-server events accept an optional acknowledgement callback:
- Success: `{ "success": true, "data": { ... } }`
- Error: `{ "success": false, "message": "Reason" }`

### Client-to-Server Events

| Event | Payload | Behavior |
| --- | --- | --- |
| `group:join` | `{ groupId: string }` | Verifies group membership and joins the socket to the `groupId` room. |
| `group:leave` | `{ groupId: string }` | Leaves the `groupId` socket room only (does **not** leave the group in the DB). |
| `message:send` | `{ groupId: string, content: string }` | Validates content (trimmed, 1–1000 chars), saves `TEXT` message to DB, broadcasts `message:new`, and acks with `{ message }`. |
| `typing:start` | `{ groupId: string }` | Verifies membership and emits `typing:update` (`isTyping: true`) to other room members. |
| `typing:stop` | `{ groupId: string }` | Verifies membership and emits `typing:update` (`isTyping: false`) to other room members. |

### Server-to-Client Events

| Event | Target Room(s) | Payload | Trigger |
| --- | --- | --- | --- |
| `message:new` | `groupId` | `{ message, sender }` | After a `TEXT` or `SYSTEM` message is saved |
| `typing:update` | `groupId` (excluding sender) | `{ groupId, userId, isTyping }` | On `typing:start` or `typing:stop` |
| `presence:update` | All groups the user belongs to | `{ userId, isOnline, lastSeen }` | On first socket connect or last socket disconnect |
| `member:removed` | `groupId` and target `userId` | `{ groupId, userId, message }` | When an admin removes a member |

### Important Real-Time Notes

- **Persist before broadcast:** If saving a message fails, `message:new` is not emitted and the ack returns `success: false`.
- **Joining rooms:** A user must emit `group:join` on a socket to receive `message:new` and `typing:update` for that group.
- **No typing timeout:** Clients are responsible for emitting `typing:stop`.
- **Single-instance presence:** `PresenceService` stores connections in an in-memory `Map`. Multi-instance deployments would need a shared store (e.g., Redis).

---

## Testing & Scripts

Tests use **Vitest** and **Supertest** with mocked Prisma and config (no live MongoDB required).

| Script | Command | Purpose |
| --- | --- | --- |
| `npm run dev` | `tsx watch src/server.ts` | Start dev server with hot reload |
| `npm run build` | `tsc` | Compile TypeScript to `dist/` |
| `npm start` | `node dist/server.js` | Run compiled production build |
| `npm run check` | `tsc --noEmit` | Run TypeScript type-checker |
| `npm test` | `vitest run` | Run all unit/integration tests once |
| `npm run test:watch` | `vitest` | Run tests in watch mode |
| `npm run lint` | `eslint .` | Check lint & formatting rules |
| `npm run lint:fix` | `eslint . --fix` | Auto-fix lint issues |
| `npm run format` | `prettier --write .` | Format codebase with Prettier |

### Test Coverage

- `account.test.ts` — Login, `/me`, change password, bcrypt, REST auth gate, Socket.IO handshake auth, server-side identity.
- `group.test.ts` — Group creation, membership/admin checks, join + system message, sole-admin leave guard, member removal + `socketsLeave`, `group:join`/`group:leave`.
- `message.test.ts` — Cursor pagination, `P2023` invalid ID mapping, socket message validation, persist-before-broadcast.
- `presence.test.ts` — Multi-connection tracking, typing broadcasts, disconnect handling.

---

## Known Issues & Roadmap

### Current Build & Config Issues

1. **TypeScript check (`npm run check`) & build (`npm run build`) fail:**
   - `src/app/middlewares/auth.ts` references `prisma.account` (dead code path).
   - `src/app/utils/session.ts` references `prisma.refreshToken` (unused helper).
   - Neither model exists in the active `schema.prisma`.
2. **Lint (`npm run lint`) fails:** One Prettier formatting error in `src/app/modules/account/account.service.ts`.
3. **`.env.example`:** Contains a `JWT_SECRET` shorter than 32 characters and omits some supported variables.
4. **`docker-compose.yml`:** Starts PostgreSQL instead of MongoDB.
5. **Swagger mismatch:** `RegisterRequest` in `account.swagger.ts` omits the required `role` field (`"USER"`).

### Security & Behavioral Gaps

- **No rate limiting** on `/api/auth/register` or `/api/auth/login` (`express-rate-limit` is installed but unused).
- **No token revocation or refresh-token rotation:** Changing a password does not invalidate existing JWTs.
- **Room cleanup on leave/delete:** Leaving a group or deleting a group does not force sockets out of the `groupId` room (only removing a member calls `socketsLeave`).
- **In-memory presence:** Not shared across multiple server instances.
- **Unused boilerplate:** `auth_cookie.ts`, `session.ts`, `otp.ts`, `mail_sender.ts`, `cloudinary.ts`, `uploader.ts`, and unused packages (`passport*`, `pg`, `pg-boss`, `nodemailer`, `cloudinary`, `multer`).

### Next Priorities

1. Remove or fix dead `prisma.account` / `prisma.refreshToken` references to restore `npm run check` and `npm run build`.
2. Fix the Prettier error in `account.service.ts` so `npm run lint` passes.
3. Update `.env.example` and `docker-compose.yml` to match MongoDB and 32+ char secrets.
4. Add rate limiting to auth routes and `socketsLeave` cleanup on group leave/delete.
5. Add live integration tests (MongoDB replica set + live Socket.IO server) and CI.

---

## Troubleshooting

- **Server exits with `Invalid environment variables`:** Check that `DATABASE_URL` is a valid URL and `JWT_SECRET` (or `ACCESS_TOKEN`) is at least 32 characters.
- **Prisma transaction errors:** MongoDB transactions require a **replica set**. Use MongoDB Atlas or configure a local replica set.
- **Socket.IO connection rejected:** Ensure `auth: { token: '<jwt>' }` is passed in the client options and the token is valid and unexpired.
- **`403 You are not a member of this group`:** Join the group first via `POST /api/groups/join` with a valid invite code.
- **`400 Invalid ID format`:** Ensure `:groupId` or `:userId` is a valid 24-character MongoDB ObjectId.
- **Swagger UI missing at `/docs`:** In production (`NODE_ENV=production`), set `ENABLE_SWAGGER=true`.

---

## Development & AI Agent Guidelines

### Coding Conventions

- Follow `route -> validation -> controller -> service -> Prisma`.
- Keep controllers thin; wrap async handlers in `catchAsync` and return responses with `manageResponse`.
- Use `AppError` for expected operational errors.
- Use TypeScript strict mode, ESM `.js` import extensions, and avoid `any`.
- Reuse the Prisma singleton from `src/app/lib/prisma.ts`.

### AI Agent Rules (`AGENTS.md` / ExpFlow)

- Always inspect the actual source code before assuming behavior; report any discrepancies in stale docs.
- Follow the ExpFlow workflow: `/propose` → explicit approval → `/apply` → `/verify` → `/sync` → `/archive`.
- Never implement features before an approved proposal, never modify unrelated files, and never claim tests/checks passed without running them.

---

## Reference Documents & License

- [AGENTS.md](file:///home/sanjida-rimi/projects/group.chat/AGENTS.md) — ExpFlow workflow rules
- [prisma/schema/schema.prisma](file:///home/sanjida-rimi/projects/group.chat/prisma/schema/schema.prisma) — Active MongoDB schema
- [package.json](file:///home/sanjida-rimi/projects/group.chat/package.json) — Dependencies, scripts, and license (`ISC`)
- `docs/audit/` & `docs/milestones/` — Historical audit reports and milestone specs
- `.expflow/` — ExpFlow context, rules, and change proposals

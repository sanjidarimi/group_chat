# Real-Time Group Chat Application (Backend)

A real-time group chat backend built with **Node.js, Express.js, TypeScript, Socket.io, MongoDB, and Prisma ORM (v6.x)**. Users can register, authenticate via JWT, create or join groups using unique invite codes, manage group memberships/roles, and exchange instant messages with live typing indicators and multi-tab online presence tracking.

---

## Tech Stack

- **Runtime & Framework:** Node.js, Express.js, TypeScript
- **Real-Time Engine:** Socket.io
- **Database & ORM:** MongoDB (Atlas / Local Replica Set) with Prisma ORM `6.x`
- **Authentication & Security:** JSON Web Tokens (`jsonwebtoken`), `bcrypt`

---

## Features

- **JWT Authentication:** Secure registration, login, and profile retrieval (`bcrypt` password hashing) plus Socket.io handshake authentication.
- **Group & Role Management:** Create groups (auto-assigning `ADMIN` role), join via unique invite codes, rename/delete groups (admin only), transfer admin ownership, and remove members.
- **Real-Time Messaging & Rooms:** Room-isolated instant messaging (`groupId` rooms), persisted to MongoDB before broadcast.
- **Cursor-Based Pagination:** Efficient message history loading (20 messages per page).
- **System Messages:** Automatic system logs when users join, leave, or are removed from a group.
- **Typing Indicators:** Real-time `typing:start` and `typing:stop` broadcasts to active room members.
- **Multi-Connection Online Presence:** Tracks active socket connections per user so a user is marked offline (`lastSeen` updated) only after their final tab/device disconnects.

---

## Project Setup & Installation

### 1. Prerequisites

- **Node.js** (v18+ recommended)
- **MongoDB** (MongoDB Atlas cluster or local MongoDB configured as a **replica set** — required by Prisma for MongoDB transactions)

### 2. Clone & Install Dependencies

    git clone <your-repository-url>
    cd <your-project-folder>
    npm install

### 3. Environment Configuration

Copy `.env.example` to `.env` and fill in your credentials:
cp .env.example .env

#### Environment Variables (`.env.example`)

| Variable         | Description                                            | Example                                                                             |
| :--------------- | :----------------------------------------------------- | :---------------------------------------------------------------------------------- |
| `PORT`           | Server port                                            | `5000`                                                                              |
| `NODE_ENV`       | Application environment (`development` / `production`) | `development`                                                                       |
| `DATABASE_URL`   | MongoDB connection string (must support replica set)   | `mongodb+srv://user:pass@cluster.mongodb.net/groupchat?retryWrites=true&w=majority` |
| `JWT_SECRET`     | Secret key for signing JWTs                            | `super_secret_jwt_key_change_me`                                                    |
| `JWT_EXPIRES_IN` | Token expiration duration                              | `7d`                                                                                |
| `CLIENT_URL`     | Allowed CORS origin(s)                                 | `http://localhost:3000`                                                             |

### 4. Prisma Setup

Generate the Prisma client and push the schema to MongoDB:
npx prisma generate
npx prisma db push

### 5. Run the Server

    # Development mode (with hot reload)
    npm run dev

    # Build and run in production
    npm run build
    npm start

---

## Database Models (Prisma Schema)

| Model           | Fields                                                      | Notes                                                               |
| :-------------- | :---------------------------------------------------------- | :------------------------------------------------------------------ |
| **User**        | `id`, `name`, `email`, `password`, `lastSeen`, `createdAt`  | `email` is unique; `password` is hashed with `bcrypt`               |
| **Group**       | `id`, `name`, `inviteCode`, `createdBy`, `createdAt`        | `inviteCode` is unique                                              |
| **GroupMember** | `id`, `groupId`, `userId`, `role`, `joinedAt`               | `role`: `ADMIN` \| `MEMBER`; compound unique on `(groupId, userId)` |
| **Message**     | `id`, `groupId`, `senderId`, `content`, `type`, `createdAt` | `type`: `TEXT` \| `SYSTEM`                                          |

---

## REST API Reference

> **Authentication:** All endpoints except `/api/auth/register` and `/api/auth/login` require the `Authorization: Bearer <token>` header.

### Authentication

| Method | Endpoint             | Access    | Description                                   |
| :----- | :------------------- | :-------- | :-------------------------------------------- |
| `POST` | `/api/auth/register` | Public    | Register a new user account                   |
| `POST` | `/api/auth/login`    | Public    | Authenticate user and receive JWT             |
| `GET`  | `/api/auth/me`       | Protected | Retrieve current authenticated user's profile |

### Groups & Membership

| Method   | Endpoint                               | Access    | Description                                                                        |
| :------- | :------------------------------------- | :-------- | :--------------------------------------------------------------------------------- |
| `POST`   | `/api/groups`                          | Protected | Create a new group (creator becomes `ADMIN`)                                       |
| `GET`    | `/api/groups`                          | Protected | List all groups the current user belongs to                                        |
| `GET`    | `/api/groups/:groupId`                 | Member    | Get group details and member list                                                  |
| `POST`   | `/api/groups/join`                     | Protected | Join a group using `{ "inviteCode": "..." }` (creates `SYSTEM` message)            |
| `PATCH`  | `/api/groups/:groupId`                 | Admin     | Rename a group                                                                     |
| `DELETE` | `/api/groups/:groupId`                 | Admin     | Delete a group and its associated data                                             |
| `POST`   | `/api/groups/:groupId/leave`           | Member    | Leave a group (`ADMIN` must transfer role or delete group first)                   |
| `PATCH`  | `/api/groups/:groupId/admin`           | Admin     | Transfer `ADMIN` role to another member                                            |
| `DELETE` | `/api/groups/:groupId/members/:userId` | Admin     | Remove a member from the group (creates `SYSTEM` message & emits `member:removed`) |

### Messages

| Method | Endpoint                                                    | Access | Description                                              |
| :----- | :---------------------------------------------------------- | :----- | :------------------------------------------------------- |
| `GET`  | `/api/groups/:groupId/messages?cursor=<messageId>&limit=20` | Member | Fetch paginated message history (default 20 per request) |

---

## Socket.io Events Reference

### Connection & Authentication

Clients must pass their JWT via the handshake auth object:

    const socket = io("http://localhost:5000", {
      auth: {
        token: "<YOUR_JWT_TOKEN>"
      }
    });

### Acknowledgement Format

Every client-to-server event accepts an acknowledgement callback returning:

    // Success
    { "success": true, "data": {} }

    // Failure
    { "success": false, "message": "You are not a member of this group" }

### Event Specifications

| Event             | Direction             | Payload                                | Behavior                                                                              |
| :---------------- | :-------------------- | :------------------------------------- | :------------------------------------------------------------------------------------ |
| `group:join`      | Client -> Server      | `{ groupId: string }`                  | Verifies group membership in DB, then joins socket to `groupId` room                  |
| `group:leave`     | Client -> Server      | `{ groupId: string }`                  | Removes socket from `groupId` room (DB membership remains intact)                     |
| `message:send`    | Client -> Server      | `{ groupId: string, content: string }` | Validates membership & length (`1–1000` chars), saves to DB, broadcasts `message:new` |
| `message:new`     | Server -> Room        | `{ message, sender }`                  | Delivers newly saved `TEXT` or `SYSTEM` message to room members                       |
| `typing:start`    | Client -> Server      | `{ groupId: string }`                  | Validates membership and emits `typing:update` (`isTyping: true`) to room             |
| `typing:stop`     | Client -> Server      | `{ groupId: string }`                  | Validates membership and emits `typing:update` (`isTyping: false`) to room            |
| `typing:update`   | Server -> Room        | `{ groupId, userId, isTyping }`        | Broadcast to all room members except the typer                                        |
| `presence:update` | Server -> Room        | `{ userId, isOnline, lastSeen }`       | Emitted to shared group rooms when user connects first socket or closes last socket   |
| `member:removed`  | Server -> Room & User | `{ groupId, userId }`                  | Notifies room and removed user; forces removed user's sockets to leave room           |

---

## Security & Validation Rules

1. **Socket Handshake Verification:** `io.use()` verifies `socket.handshake.auth.token` before allowing connection. Unauthenticated connections are immediately rejected.
2. **Server-Side Identity:** `senderId` / `userId` is always extracted from the verified JWT payload—never trusted from client event payloads.
3. **Membership Enforcement:** Every group REST endpoint and Socket.io event checks active `GroupMember` status before proceeding.
4. **Input Validation:** Empty messages and messages exceeding `1,000` characters are rejected with an error response/callback.
5. **Persist Before Broadcast:** Messages are written to MongoDB via Prisma before `message:new` is emitted to the room.

---

## Verification Checklist

- [x] Two users in the same group receive each other's messages instantly.
- [x] Non-members are blocked from joining rooms, sending messages, or reading history.
- [x] Socket connections without a valid JWT are rejected.
- [x] Removed members immediately stop receiving room messages via `member:removed`.
- [x] Closing one of multiple active tabs keeps the user marked as online until all sockets close.
- [x] Messages persist across server restarts in MongoDB.
- [x] Clients cleanly rejoin group rooms upon reconnection.

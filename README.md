# 📝 NotesVerb Microservices Backend

A production-inspired **Microservices Backend** built with **Node.js, TypeScript, Express, PostgreSQL, Prisma ORM, and Docker**.

This project demonstrates how independent services communicate through an **API Gateway**, use **centralized authentication**, and maintain **service isolation** while sharing common utilities through a reusable shared package.

---

## 🚀 Features

### 🔐 Authentication Service
- User Registration
- User Login
- JWT Access Tokens
- Refresh Tokens
- Token Validation Endpoint
- Secure Password Hashing (bcrypt)
- Refresh Token Storage

### 👤 User Service
- Create User Profile
- Get User Profile
- Update User Profile
- Delete User Profile

### 📝 Notes Service
- Create Notes
- Get Note by ID
- Get All Notes
- Search Notes
- Pagination
- Soft Delete Support
- Associate Notes with Tags

### 🏷️ Tags Service
- Create Tags
- Get Tag by ID
- Get All Tags
- Validate Tag IDs
- User-specific Tags
- Prevent Duplicate Tag Names

### 🌐 API Gateway
- Single Entry Point
- Request Routing
- Centralized Authentication
- User Context Propagation
- Reverse Proxy

### 📦 Shared Package
Reusable package containing:

- Middleware
- Types
- Utilities
- Validation Schemas
- Response Helpers

---

# 🏗 Architecture

```text
                    Client
                       │
                       ▼
               API Gateway (8080)
                       │
      ┌────────────────┼────────────────┐
      │                │                │
      ▼                ▼                ▼
 Auth Service     User Service     Notes Service
      │                                  │
      │                                  ▼
      │                          Tags Service
      │
 PostgreSQL Databases
```

---

# 🔄 Request Flow

## Public Request

```text
Client
   │
   ▼
API Gateway
   │
   ▼
Auth Service
```

Example:

```
POST /api/auth/login
```

---

## Protected Request

```text
Client
   │
Authorization: Bearer Token
   │
   ▼
API Gateway
   │
Validate Token
   │
   ▼
Auth Service (/validate)
   │
Returns userId
   │
Adds x-user-id Header
   │
   ▼
Requested Service
```

Services trust the API Gateway and use the forwarded **x-user-id** instead of verifying JWTs themselves.

---

# 🔗 Inter-Service Communication

Services communicate using HTTP.

Example:

```text
Create Note
      │
      ▼
Notes Service
      │
      ▼
TagsServiceClient
      │
HTTP Request
      ▼
Tags Service
      │
Validate Tag IDs
      ▼
Response
      │
      ▼
Create Note-Tag Mapping
```

---

# 📁 Project Structure

```text
notesverb-microservices-backend/
│
├── api-gateway/
│
├── services/
│   ├── auth-service/
│   ├── user-service/
│   ├── notes-service/
│   └── tags-service/
│
├── shared/
│   ├── middleware/
│   ├── types/
│   ├── utils/
│   └── validation/
│
├── docker-compose.yml
├── init-database.sql
├── package.json
└── README.md
```

---

# ⚙ Tech Stack

## Backend

- Node.js
- TypeScript
- Express.js

## Database

- PostgreSQL
- Prisma ORM

## Authentication

- JWT
- bcrypt

## API

- REST API
- Axios
- HTTP Proxy Middleware

## DevOps

- Docker
- Docker Compose

---

# 📦 Services

| Service | Port |
|----------|------|
| API Gateway | 8080 |
| Auth Service | 3001 |
| User Service | 3002 |
| Notes Service | 3003 |
| Tags Service | 3004 |

---

# 🔐 Authentication Flow

```text
Register
      │
      ▼
Login
      │
      ▼
Access Token
Refresh Token
      │
      ▼
Protected Request
      │
      ▼
Gateway
      │
      ▼
Auth Service Validation
      │
      ▼
x-user-id
      │
      ▼
Target Service
```

---

# 🗄 Database Design

## Auth Service

- Users
- Refresh Tokens

## User Service

- User Profiles

## Notes Service

- Notes
- NoteTags

## Tags Service

- Tags

Each service owns its own database schema.

---

# 🧩 Design Decisions

This implementation extends the original reference architecture with several improvements.

### ✅ Shared Package

Instead of duplicating code across services, common functionality is extracted into a reusable package.

Includes:

- Middleware
- Types
- Utilities
- Validation
- Response Helpers

---

### ✅ Centralized Authentication

Instead of every service verifying JWT tokens independently:

```text
Service
   │
jwt.verify()
```

Authentication is centralized.

```text
Gateway
    │
    ▼
Auth Service
    │
Validate Token
    ▼
userId
    ▼
Target Service
```

Only the **Auth Service** knows the JWT secret.

---

### ✅ User Context Propagation

After validation, the gateway forwards:

```
x-user-id
```

to downstream services.

Services no longer need to decode JWTs.

---

### ✅ Service Isolation

Each service

- owns its database
- owns its business logic
- exposes only required endpoints

---

# 🧪 Current API

## Auth

```
POST   /api/auth/register
POST   /api/auth/login
POST   /api/auth/refresh
POST   /api/auth/logout
POST   /api/auth/validate
```

---

## Users

```
GET    /api/users/profile
PUT    /api/users/profile
DELETE /api/users/profile
```

---

## Notes

```
POST   /api/notes
GET    /api/notes
GET    /api/notes/:noteId
```

---

## Tags

```
POST   /api/tags
GET    /api/tags
GET    /api/tags/:tagId
POST   /api/tags/internal/validate
```

---

# 🚀 Running the Project

## Clone

```bash
git clone https://github.com/<your-username>/notesverb-microservices-backend.git
```

---

## Install

```bash
npm install
```

---

## Build Shared Package

```bash
cd shared

npm install
npm run build
```

---

## Start PostgreSQL

```bash
docker compose up -d
```

---

## Run Services

API Gateway

```bash
cd api-gateway
npm run dev
```

Auth Service

```bash
cd services/auth-service
npm run dev
```

User Service

```bash
cd services/user-service
npm run dev
```

Notes Service

```bash
cd services/notes-service
npm run dev
```

Tags Service

```bash
cd services/tags-service
npm run dev
```

---



# 👨‍💻 Author

**Vignesh M**


---

# Records Management API

A backend API built with NestJS, TypeScript, PostgreSQL, and Prisma.

This project is a secure records management system where users can register, log in, and access protected routes using JWT authentication. It is being built as a backend portfolio project focused on authentication, authorization, database modeling, and clean API structure.

## Tech Stack

- NestJS
- TypeScript
- PostgreSQL
- Prisma
- Docker Compose
- bcrypt
- JWT

## Features

### Authentication and Authorization

- User registration and login
- Secure password hashing with bcrypt
- JWT access token generation
- Protected routes using bearer token authentication
- Current user endpoint
- Role-based authorization (USER and ADMIN)
- Admin-only routes
- Admin-only access to all records

### User and Record Management

- User profile creation and updates
- User-owned profile access
- Record creation, retrieval, updates, and deletion
- Record ownership enforcement
- Case-insensitive record search
- Record filtering by status
- Pagination with total record count and page metadata

### Record Workflow

- Record status workflow using `DRAFT`, `ACTIVE`, and `ARCHIVED`
- Enforced status transitions:
  - `DRAFT -> ACTIVE`
  - `ACTIVE -> ARCHIVED`
- Invalid status transitions are rejected

### Audit Logging

- Audit logging for record creation, updates, and status changes
- Audit logs track actions, user IDs, record IDs, and timestamps
- Protected endpoint for retrieving record audit history

### Database and Data Integrity

- PostgreSQL database managed with Docker Compose
- Prisma ORM for database access
- Database migrations and schema management
- Atomic database transactions for record updates and status changes
- Interactive database transactions for record creation
- Transaction rollback to maintain data consistency

### Request Validation

- Request validation with DTOs
- Invalid request handling with 400 responses
- Unauthorized request handling with 401 responses
- Forbidden request handling with 403 responses



## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/health` | Checks API status |
| POST | `/auth/register` | Creates a new user |
| POST | `/auth/login` | Logs in a user and returns a JWT |
| GET | `/auth/me` | Returns the current authenticated user |
| GET | `/profiles/me` | Returns the authenticated user's profile |
| PATCH | `/profiles/me` | Creates or updates the authenticated user's profile |
| GET | `/profiles/admin/users` | Admin-only route that returns all users with their profiles |
| GET | `/records/admin/all` | Admin-only route that returns all records |
| PATCH | `/records/:id/status` | Update a record's workflow status |

## Authentication

Protected routes require a JWT access token.

After logging in, copy the `accessToken` from the login response and send it in the `Authorization` header:

```http
Authorization: Bearer jwt-access-token
```

Example protected request:

```http
GET /auth/me
Authorization: Bearer jwt-access-token
```


## Local Development

Start the PostgreSQL database:

```bash
docker compose up -d
```

Start the development server:

```bash
npm run start:dev
```

Stop the database:

```bash
docker compose down
```

## Environment Variables

Create a `.env` file in the project root:

```env
DATABASE_URL="postgresql://records_user26:records_password26@localhost:5432/records_management?schema=public"
JWT_SECRET="your-local-jwt-secret"
```

The `.env` file is ignored by Git and should not be committed.

# Planned Features

- more stuff

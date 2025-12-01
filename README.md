# Backend Assessment - Node.js + TypeScript + PostgreSQL

RESTful API with JWT authentication using Express, TypeScript, and PostgreSQL. Includes Docker setup and comprehensive test coverage.

## Features

- User registration and authentication
- JWT-based authorization
- Protected routes with middleware
- PostgreSQL database with migrations
- Docker containerization
- Controllers/Services architecture
- Unit tests with Jest (94% coverage)
- TypeScript for type safety

## Tech Stack

- **Runtime**: Node.js 18
- **Language**: TypeScript
- **Framework**: Express
- **Database**: PostgreSQL 15
- **Authentication**: JWT (jsonwebtoken)
- **Password Hashing**: bcrypt
- **Testing**: Jest + Supertest
- **Containerization**: Docker + Docker Compose

## Project Structure

```
├── src/
│   ├── controllers/       # Request handlers
│   │   ├── authController.ts
│   │   └── profileController.ts
│   ├── services/          # Business logic
│   │   ├── authService.ts
│   │   └── userService.ts
│   ├── routes/            # API routes
│   │   ├── auth.ts
│   │   └── profile.ts
│   ├── middleware/        # Auth middleware
│   │   └── authMiddleware.ts
│   ├── models/            # Type definitions
│   │   └── user.ts
│   ├── migrations/        # Database migrations
│   │   └── 001_create_users.sql
│   ├── app.ts            # Express app setup
│   ├── db.ts             # Database connection
│   └── index.ts          # Server entry point
├── tests/                # Test files
│   ├── auth.test.ts
│   └── profile.test.ts
├── docker-compose.yml    # Docker services
├── Dockerfile            # App container
└── jest.config.js        # Test configuration
```

## Quick Start with Docker

### Prerequisites
- Docker and Docker Compose

### Setup

1. Clone and start:
   ```bash
   git clone <repository-url>
   cd winona-backend-assessment-test
   docker-compose up --build
   ```

   This starts PostgreSQL on port 5432, runs migrations, and starts the API on port 4000.

2. Test it:
   ```bash
   curl http://localhost:4000/profile
   # Returns: {"error":"No token provided"}
   ```

### Environment Variables (Docker)

Configured in `docker-compose.yml`:
- `DATABASE_URL` - PostgreSQL connection string
- `JWT_SECRET` - Secret key for JWT tokens
- `PORT` - Application port (default: 4000)

## Local Development

### Prerequisites
- Node.js 18+
- PostgreSQL 15+

### Setup

```bash
npm install
cp .env.example .env
# Edit .env with your PostgreSQL credentials
createdb assessment_db
npm run migrate
npm run dev
```

## API Endpoints

### Register
```bash
POST /auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "SecurePassword123!"
}
```

### Login
```bash
POST /auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "SecurePassword123!"
}

# Returns: { "token": "eyJhbGc..." }
```

### Get Profile
```bash
GET /profile
Authorization: Bearer <jwt-token>

# Returns user data (id, email, created_at)
```

## Testing

```bash
npm test              # Run all tests
npm run test:watch    # Watch mode
npm run test:coverage # With coverage report
```

**Coverage: 94.33%** - 14 tests covering registration, login, and profile endpoints.

## Scripts

```bash
npm run dev          # Start development server with hot reload
npm run build        # Build TypeScript to JavaScript
npm start            # Start production server
npm run migrate      # Run database migrations
npm test             # Run tests
npm run test:watch   # Run tests in watch mode
npm run test:coverage # Run tests with coverage report
```

## Database Schema

### Users Table
```sql
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT UNIQUE NOT NULL,
  password TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT now()
);
```

## Architecture

The codebase follows a layered architecture:

- **Routes** - Define endpoints and wire up controllers
- **Controllers** - Handle HTTP requests/responses
- **Services** - Business logic and database operations

This makes the code easier to test and maintain.

**Security:**
- Passwords hashed with bcrypt
- JWT tokens expire after 1 hour
- Parameterized queries prevent SQL injection

## Debugging

See [DEBUGGING_REPORT.md](./DEBUGGING_REPORT.md) for the bugs found and how they were fixed.

## Docker Commands

```bash
docker-compose up              # Start services
docker-compose up -d           # Start detached
docker-compose logs -f app     # View logs
docker-compose down            # Stop
docker-compose down -v         # Stop and remove data
```
# Debugging Report

## Bugs Found and Fixed

### Bug #1: Missing @types/pg Dependency
**Location**: `package.json`

**Description**: The package.json was missing TypeScript type definitions for the `pg` module. While types for bcrypt, express, jsonwebtoken, and node were included, the pg types were omitted.

**Impact**: Build fails during `npm run build` with error "Could not find a declaration file for module 'pg'". This blocks Docker container builds and prevents deployment.

**How Found**: Encountered during Docker build when executing `RUN npm run build`. The TypeScript compiler performs full type checking (unlike dev mode which uses `--transpile-only`).

**Fix**: Added `"@types/pg": "^8.11.10"` to devDependencies.

**Before:**
```json
"devDependencies": {
  "@types/bcrypt": "^5.0.2",
  "@types/express": "^4.17.21",
  "@types/jsonwebtoken": "^9.0.6",
  "@types/node": "^20.11.30",
  "ts-node-dev": "^2.0.0",
  "typescript": "^5.4.3"
}
```

**After:**
```json
"devDependencies": {
  "@types/bcrypt": "^5.0.2",
  "@types/express": "^4.17.21",
  "@types/jsonwebtoken": "^9.0.6",
  "@types/node": "^20.11.30",
  "@types/pg": "^8.11.10",
  "ts-node-dev": "^2.0.0",
  "typescript": "^5.4.3"
}
```

---

### Bug #2: JWT Secret Typo
**Location**: `src/routes/auth.ts:35`

**Description**: Typo in environment variable name - `JWT_SECERT` instead of `JWT_SECRET`.

**Impact**: Server crashes on login with "secretOrPrivateKey must have a value". Users get "Empty reply from server".

**How Found**: Login test failed with curl. Docker logs showed JWT signing error at line 35.

**Fix**: Changed `process.env.JWT_SECERT!` to `process.env.JWT_SECRET!`

**Before:**
```typescript
const token = jwt.sign({ id: user.id }, process.env.JWT_SECERT!, {
  expiresIn: "1h",
});
```

**After:**
```typescript
const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET!, {
  expiresIn: "1h",
});
```

---

### Bug #3: Missing await on bcrypt.compare()
**Location**: `src/routes/auth.ts:32`

**Description**: `bcrypt.compare()` returns a Promise but wasn't being awaited. This makes `isValid` always truthy (it's a Promise object), bypassing password verification entirely.

**Impact**: Any password works for any user. Complete authentication bypass.

**How Found**: Code review while investigating Bug #2.

**Fix**: Added `await` keyword.

**Before:**
```typescript
const isValid = bcrypt.compare(password, user.password);
if (!isValid) return res.status(401).json({ error: "Invalid credentials" });
```

**After:**
```typescript
const isValid = await bcrypt.compare(password, user.password);
if (!isValid) return res.status(401).json({ error: "Invalid credentials" });
```

---

### Bug #4: Wrong Authorization Header
**Location**: `src/middleware/authMiddleware.ts:9`

**Description**: Middleware reads `req.headers["authorization-token"]` instead of the standard `authorization` header with Bearer token format.

**Impact**: Profile endpoint always returns "No token provided" despite valid JWT in Authorization header.

**How Found**: Profile test with valid token and standard Bearer format failed.

**Fix**: Changed to read `req.headers.authorization` and extract token from `Bearer <token>` format.

**Before:**
```typescript
const token = req.headers["authorization-token"];
if (!token) return res.status(401).json({ error: "No token provided" });

try {
  const decoded = jwt.verify(token as string, process.env.JWT_SECRET!);
  (req as any).user = decoded;
  next();
} catch (err) {
  res.status(401).json({ error: "Invalid token" });
}
```

**After:**
```typescript
const authHeader = req.headers.authorization;
if (!authHeader) return res.status(401).json({ error: "No token provided" });

const token = authHeader.startsWith("Bearer ") 
  ? authHeader.substring(7) 
  : authHeader;

try {
  const decoded = jwt.verify(token, process.env.JWT_SECRET!);
  (req as any).user = decoded;
  next();
} catch (err) {
  res.status(401).json({ error: "Invalid token" });
}
```

---

### Bug #5: Column Name Mismatch
**Location**: `src/routes/profile.ts:10`

**Description**: Query uses `WHERE user_id = $1` but the schema defines the column as `id`.

**Impact**: Profile endpoint returns "Something went wrong". Query fails because `user_id` column doesn't exist.

**How Found**: Profile test returned 500 error. Compared query with migration schema.

**Fix**: Changed to `WHERE id = $1` and selected only `id, email, created_at` (excluded password).

**Before:**
```typescript
const result = await pool.query("SELECT * FROM users WHERE user_id = $1", [ 
  userId,
]);
res.json(result.rows[0]);
```

**After:**
```typescript
const result = await pool.query(
  "SELECT id, email, created_at FROM users WHERE id = $1", 
  [userId]
);
res.json(result.rows[0]);
```

---

### Bug #6: User Model Schema Mismatch
**Location**: `src/models/user.ts`

**Description**: User model defined `username` field but database schema uses `email`.

**Impact**: Type definitions don't match actual database structure, causing confusion and potential runtime errors.

**How Found**: Code review during controller implementation.

**Fix**: Updated User type to use `email` instead of `username`.

**Before:**
```typescript
export type User = {
  id: string;
  username: string;
  password: string;
  created_at: Date;
};
```

**After:**
```typescript
export type User = {
  id: string;
  email: string;
  password: string;
  created_at: Date;
};
```

---

## Architecture Improvements

### Controllers and Services Implementation
**Requirement**: Assessment required controllers and services layers (Task #5).

**What was done**:
- Created `src/services/` with `authService.ts` and `userService.ts`
- Created `src/controllers/` with `authController.ts` and `profileController.ts`
- Moved business logic from routes to services
- Controllers handle request/response, services handle business logic
- Routes now only define endpoints and wire up controllers

**Benefits**:
- Separation of concerns
- Easier to test
- Business logic reusable
- Cleaner code organization

---

## Debugging Process

**Environment Setup**
- Added Docker configuration for consistent dev environment
- Attempted build which revealed TypeScript compilation issues
- Used `docker-compose logs` to monitor runtime errors

**Testing Approach**
- Tested endpoints with curl in order: register → login → profile
- Monitored Docker logs when requests failed or server crashed
- Reviewed source code at error locations from stack traces
- Compared database schema with queries

**Tools**
- Docker/docker-compose
- curl
- TypeScript compiler
- Code review

---

## Test Summary

| Endpoint | Status | Notes |
|----------|--------|-------|
| POST /auth/register | ✓ | Working |
| POST /auth/login | ✓ | Returns JWT |
| GET /profile | ✓ | Returns user data (no password) |

All authentication flows working correctly.

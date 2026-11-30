# FitFlix Security Assessment

A Q&A-style security review addressing common concerns across the client, backend, and database layers.

---

## Client-Side Security

### 1. How is XSS mitigated?

| Layer | Mechanism | Reference |
|-------|-----------|-----------|
| React | Auto-escapes all JSX interpolations (`{}`) by default, preventing DOM-based XSS | All `fitflix-web/` components |
| MUI | Material UI components sanitize props internally | MUI component usage across `fitflix-web/` |
| Input validation | Backend `ValidationPipe` with `whitelist: true` strips unexpected fields before they reach the database | `fitflix-backend/src/main.ts` |

### 2. How are authentication tokens stored securely?

| Token | Storage | Why it is secure |
|-------|---------|------------------|
| JWT access token | Held **in memory only** (JavaScript variable) | Never persisted to `localStorage` or `sessionStorage`; inaccessible to XSS-injected scripts after page refresh |
| Refresh token | `httpOnly`, `secure`, `sameSite: lax` cookie | Cannot be read by client-side JavaScript; sent only over HTTPS in production |

**Files:**
- `fitflix-backend/src/modules/auth/auth.service.ts` (cookie settings)
- `packages/auth/src/AuthProvider.tsx` (in-memory token handling)

### 3. How is MITM (Man-in-the-Middle) attack prevented?

| Control | Detail |
|---------|--------|
| HTTPS | All production traffic served over TLS |
| Secure cookie flag | Refresh-token cookie has `secure: true` in production, so it is never sent over plain HTTP |
| CORS whitelist | Only explicitly listed origins can make credentialed requests |

**File:** `fitflix-backend/src/main.ts`

### 4. What CSP / SameSite cookie policies are in place?

| Policy | Value | Effect |
|--------|-------|--------|
| `sameSite` | `lax` | Cookie is sent on top-level navigations but **not** on cross-site sub-requests, mitigating CSRF |
| `httpOnly` | `true` | Cookie inaccessible to JavaScript |
| `secure` | `true` (production) | Cookie only transmitted over HTTPS |

**File:** `fitflix-backend/src/modules/auth/auth.service.ts`

---

## Backend Security

### 5. How is SQL injection prevented?

| Layer | Mechanism |
|-------|-----------|
| Prisma ORM | All queries use **parameterized prepared statements** by default |
| Raw queries | Any `prisma.$queryRaw` calls use tagged template literals (`Prisma.sql`), which auto-parameterize values |
| Input validation | `class-validator` + `ValidationPipe({ whitelist: true })` strips unknown properties before they reach any service |

**Files:** All `*.service.ts` files (Prisma calls); `fitflix-backend/src/main.ts` (ValidationPipe)

### 6. How are sessions managed?

| Aspect | Detail |
|--------|--------|
| Access token lifetime | **15 minutes** (short-lived JWT) |
| Refresh token lifetime | **7 days**, stored as a hashed value in the database |
| Token rotation | A new refresh token is issued on every refresh; the old one is invalidated |
| Logout | Refresh token is deleted from the database, preventing reuse |

**File:** `fitflix-backend/src/modules/auth/token.service.ts`

### 7. How is API access control enforced?

| Control | Detail |
|---------|--------|
| Global guard | `JwtAuthGuard` is registered as a global guard via `APP_GUARD` in `app.module.ts` — every endpoint requires authentication by default |
| Role-based access | `@Roles()` decorator + `RolesGuard` restricts endpoints to specific user roles |
| Public routes | `@Public()` decorator opts specific endpoints (login, register, health) out of authentication |

**Files:**
- `fitflix-backend/src/app.module.ts` (global guard registration)
- `fitflix-backend/src/modules/auth/guards/` (JwtAuthGuard, RolesGuard)

### 8. How is data transmitted securely between client and server?

| Control | Detail |
|---------|--------|
| CORS | Configured with an explicit origin whitelist; credentials mode enabled |
| Cookies | `httpOnly`, `secure`, `sameSite: lax` |
| HTTPS | Enforced in production environments |

**File:** `fitflix-backend/src/main.ts`

---

## Database Security

### 9. Is data encrypted at rest and in transit?

| Layer | Encryption |
|-------|------------|
| **In transit** | PostgreSQL connections use TLS (`sslmode=require` in production connection string) |
| **At rest** | Handled by the managed PostgreSQL hosting provider (e.g., AWS RDS, DigitalOcean, Railway) which encrypts storage volumes by default |

### 10. Is the principle of least privilege applied?

**Recommendation (production):**

| DB User | Permissions |
|---------|-------------|
| `fitflix_app` | `SELECT`, `INSERT`, `UPDATE`, `DELETE` on application tables only |
| `fitflix_migration` | All DDL permissions — used only for `prisma migrate deploy` |
| `postgres` (superuser) | **Never used by the application** |

Create the app user:

```sql
CREATE USER fitflix_app WITH PASSWORD '<strong-random>';
GRANT CONNECT ON DATABASE fitflix TO fitflix_app;
GRANT USAGE ON SCHEMA public TO fitflix_app;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO fitflix_app;
ALTER DEFAULT PRIVILEGES IN SCHEMA public
  GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO fitflix_app;
```

### 11. How are database backups secured?

| Aspect | Approach |
|--------|----------|
| Automated backups | Use managed PostgreSQL backup features (e.g., AWS RDS automated snapshots, DigitalOcean daily backups) |
| Point-in-time recovery | Enable WAL archiving for PITR on the managed provider |
| Backup encryption | Backups inherit the provider's at-rest encryption |
| Access control | Backup access restricted to infrastructure admin IAM roles only |

### 12. How is SQL injection prevented at the database level?

| Layer | Mechanism |
|-------|-----------|
| Prisma ORM | Parameterized queries — user input is **never** interpolated into SQL strings |
| ValidationPipe | `whitelist: true` strips unexpected fields; `class-validator` decorators enforce types and constraints |
| No dynamic SQL | The application does not construct SQL strings from user input |

**File:** `fitflix-backend/src/main.ts`

---

## Additional Security Features

| Feature | Detail | File / Package |
|---------|--------|----------------|
| **Password hashing** | Argon2id with `memoryCost: 65536`, `timeCost: 3`, `parallelism: 4` | `fitflix-backend/src/modules/auth/auth.service.ts` |
| **Rate limiting** | `@nestjs/throttler` applied globally to prevent brute-force and DDoS | `fitflix-backend/src/app.module.ts` |
| **Input validation** | `class-validator` + `class-transformer` with `whitelist: true` and `forbidNonWhitelisted: true` | `fitflix-backend/src/main.ts`, all `*.dto.ts` files |

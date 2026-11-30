# FitFlix

A full-stack fitness class marketplace where consumers discover and book classes at partner studios, and studio staff manage their schedules, bookings, and instructors.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 16, React 19, TypeScript, MUI 7, React Query, Zustand |
| Backend | NestJS 11, TypeScript, Prisma ORM, PostgreSQL |
| Auth | JWT (access + refresh token), Argon2id password hashing |
| API Docs | Swagger (auto-generated) |

## Prerequisites

Make sure you have the following installed:

- **Node.js** v20+ ([download](https://nodejs.org))
- **Docker Desktop** ([download](https://www.docker.com/products/docker-desktop)) — for running PostgreSQL
- **Git** (optional, for cloning)

## Project Structure

```
FitFlix/
├── fitflix-backend/        # NestJS API server (port 3000)
├── fitflix-web/            # Next.js frontend (port 3001)
│   ├── apps/web/           # Single consolidated app
│   └── packages/           # Shared libraries (ui, api-client, auth, validation)
├── SECURITY.md             # Security architecture documentation
└── README.md               # This file
```

## Getting Started

### Step 1: Start the Database

Open a terminal in the `fitflix-backend/` folder:

```bash
cd fitflix-backend
docker compose up -d
```

This starts a PostgreSQL 16 instance on **port 5433** (to avoid conflicts with any existing Postgres on 5432).

Verify it's running:
```bash
docker compose ps
```

### Step 2: Set Up the Backend

Still in the `fitflix-backend/` folder:

```bash
# 1. Install dependencies
npm install

# 2. Copy environment config
cp .env.example .env

# 3. Generate Prisma client
npx prisma generate

# 4. Run database migrations
npx prisma migrate dev

# 5. Seed the database with test data
npm run seed

# 6. Start the API server
npm run start:dev
```

The API will be running at **http://localhost:3000**.

Swagger docs are available at **http://localhost:3000/api/docs**.

### Step 3: Set Up the Frontend

Open a **new terminal** in the `fitflix-web/` folder:

```bash
# 1. Install dependencies
npm install

# 2. Copy environment config
cp apps/web/.env.local.example apps/web/.env.local

# 3. Start the dev server
npm run dev
```

The app will be running at **http://localhost:3001**.

## Test Accounts

The seed script creates these accounts (all use password: `TestPassword123!`):

| Email | Role | Credits | Description |
|-------|------|---------|-------------|
| `consumer@test.com` | Consumer | 20 | Browse classes and book |
| `consumer2@test.com` | Consumer | 20 | Second test consumer |
| `owner@yogastudio.com` | Studio Staff | — | Manages "Zen Yoga Studio" |
| `staff@pilateshub.com` | Studio Staff | — | Manages "Pilates Hub" |
| `admin@fitflix.com` | Admin | — | Admin user |

## Using the App

### As a Consumer

1. Open **http://localhost:3001** and log in with `consumer@test.com` / `TestPassword123!`
2. You'll land on the **Dashboard** showing your upcoming bookings and credit balance
3. Go to **Browse Classes** to see available fitness classes
4. Click a class to view details, then click **Book** to reserve a spot (costs credits)
5. Go to **My Bookings** to see your bookings — you can cancel for a full refund
6. Go to **Credits** to purchase more credit packs

### As Studio Staff

1. Log in with `owner@yogastudio.com` / `TestPassword123!`
2. You'll be redirected to the **Studio Dashboard** at `/studio/dashboard`
3. Manage **Classes** — create class types and schedule class slots
4. View **Bookings** — check in consumers, mark no-shows, approve/reject
5. Manage **Instructors** and **Locations**
6. Configure **Settings** — booking window, cancellation policy

### Booking Flow (End-to-End)

```
Consumer browses classes → Selects a class → Books (credits deducted)
→ Booking appears in "My Bookings" (status: CONFIRMED)
→ Studio staff sees it in "Bookings" → Can check-in the consumer
→ Consumer can cancel before class starts → Credits refunded
```

## API Endpoints

Full API documentation is available at **http://localhost:3000/api/docs** (Swagger UI).

Key endpoints:

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/v1/auth/register` | Register new user |
| POST | `/api/v1/auth/login` | Login, get JWT token |
| GET | `/api/v1/classes` | Browse classes (public) |
| GET | `/api/v1/studios` | Browse studios (public) |
| POST | `/api/v1/bookings` | Book a class |
| DELETE | `/api/v1/bookings/:id` | Cancel a booking |
| GET | `/api/v1/me/balance` | Get credit balance |
| POST | `/api/v1/me/buy-credits` | Purchase a credit pack |
| GET | `/api/v1/studio/dashboard` | Studio dashboard |
| GET | `/api/v1/studio/bookings` | Studio's bookings |

## Environment Variables

### Backend (`fitflix-backend/.env`)

| Variable | Description | Default |
|----------|-------------|---------|
| `DATABASE_URL` | PostgreSQL connection string | `postgresql://postgres:postgres@localhost:5433/fitflix` |
| `JWT_SECRET` | Secret key for JWT signing (min 32 chars) | — |
| `JWT_ACCESS_EXPIRY` | Access token lifetime | `15m` |
| `JWT_REFRESH_EXPIRY` | Refresh token lifetime | `7d` |
| `PORT` | API server port | `3000` |
| `FRONTEND_URL` | Frontend URL (for email links) | `http://localhost:3001` |
| `CORS_ORIGINS` | Allowed CORS origins (comma-separated) | `http://localhost:3001` |

### Frontend (`fitflix-web/apps/web/.env.local`)

| Variable | Description | Default |
|----------|-------------|---------|
| `NEXT_PUBLIC_API_URL` | Backend API base URL | `http://localhost:3000/api/v1` |

## Troubleshooting

**Port 3000 already in use:**
Kill the process using the port and restart:
```bash
# Windows
netstat -ano | findstr :3000
taskkill /F /PID <PID>

# Mac/Linux
lsof -i :3000
kill -9 <PID>
```

**Database connection refused:**
Make sure Docker is running and the postgres container is up:
```bash
docker compose ps
docker compose up -d
```

**Prisma migration issues:**
Reset the database and re-run:
```bash
npx prisma migrate reset
npm run seed
```

**Frontend can't reach backend:**
Check that `apps/web/.env.local` has the correct API URL and that the backend is running on port 3000.

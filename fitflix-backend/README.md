# FitFlix Backend 🏋️‍♂️🎬

> **The fitness class marketplace for the Baltic region.**  
> A scalable, atomic, and immutable booking platform connecting fitness enthusiasts with boutique studios.

![Node](https://img.shields.io/badge/Node.js-v20-green?style=flat&logo=node.js)
![NestJS](https://img.shields.io/badge/NestJS-v10-red?style=flat&logo=nestjs)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-v16-blue?style=flat&logo=postgresql)
![Prisma](https://img.shields.io/badge/Prisma-ORM-teal?style=flat&logo=prisma)
![License](https://img.shields.io/badge/License-Private-lightgrey?style=flat)

---

## 📚 About the Project

**FitFlix** is a localized fitness marketplace (similar to ClassPass) tailored for the Lithuanian market. It allows users to purchase credit-based subscriptions and book classes at various partner studios using a unified currency system.

### Key Features
*   **💳 Unified Credit System:** Immutable ledger for managing subscription and purchase credits.
*   **🔒 Atomic Booking Engine:** Pessimistic locking guarantees ZERO double bookings, even under high load.
*   **🏢 Studio Management:** Comprehensive portal for studios to manage locations, instructors, and schedules.
*   **📱 Subscription & Payments:** Seamless integration with Stripe for monthly/annual recurring billing.
*   **🔔 Smart Notifications:** Automated emails and push notifications (Firebase) for booking updates.
*   **📊 Admin Dashboard:** Robust tools for platform oversight, studio approval, and financial reporting.

---

## 🛠 Tech Stack

We use a modern, strictly typed stack designed for reliability and developer experience.

| Component | Technology | Description |
| :--- | :--- | :--- |
| **Framework** | [NestJS](https://nestjs.com/) | Modular architecture with strong dependency injection. |
| **Language** | [TypeScript](https://www.typescriptlang.org/) | Strict mode enabled for maximum type safety. |
| **Database** | [PostgreSQL](https://www.postgresql.org/) | ACID-compliant relational database. |
| **ORM** | [Prisma](https://www.prisma.io/) | Type-safe database client with auto-generated types. |
| **Queue** | [BullMQ](https://docs.bullmq.io/) + Redis | Robust background job processing. |
| **Testing** | [Jest](https://jestjs.io/) | Unit, Integration, and End-to-End testing. |

---

## 🚀 Getting Started

Follow this "Zero to Hero" guide to get your local environment running in less than 10 minutes.

### 1. Prerequisites
Ensure you have the following installed:
*   **Node.js** (v20 LTS recommended)
*   **Docker Desktop** (for running PostgreSQL and Redis)
*   **npm** (comes with Node.js)

### 2. Installation
Clone the repo and install dependencies:
```bash
git clone <repo-url>
cd fitflix-backend
npm install
```

### 3. Environment Setup
1.  Copy the example environment file:
    ```bash
    cp .env.example .env
    ```
2.  **Configure your `.env` file.** The default values work with the Docker Compose setup, but ensure you review them:

| Variable | Description | Default (Dev) |
| :--- | :--- | :--- |
| `DATABASE_URL` | PostgreSQL connection string | `postgresql://postgres:postgres@localhost:5433/fitflix...` |
| `REDIS_URL` | Redis connection string | `redis://localhost:6379` |
| `JWT_SECRET` | Secret for signing tokens | *Change this locally* |
| `STRIPE_SECRET_KEY` | Stripe Test API Key | `sk_test_...` |

### 4. Database Setup
Start the infrastructure services and run migrations:

```bash
# Start Postgres and Redis in the background
docker-compose up -d

# Apply database migrations
npx prisma migrate dev
```

---

## 🌱 Seeding Data

Populate your local database with dummy data for testing. We provide a single command to run all seeding phases in the correct order.

```bash
# Run all seeding phases (1 through 9)
npm run seed
```

### Individual Seeding Phases
If you need to run specific phases, you can use `npx ts-node`:

```bash
# Phase 1-3: Foundation (Users, Studios, Classes, Credits)
npx ts-node seeds/phase_1_2_3_seed.ts

# Phase 4: Booking Engine (Bookings, Waitlists)
npx ts-node seeds/phase_4_seed.ts

# Phase 5: Subscriptions & Payments
npx ts-node seeds/phase_5_seed.ts

# Phase 6: Notification Preferences
npx ts-node seeds/phase_6_seed.ts

# Phase 7: Reviews & Ratings
npx ts-node seeds/phase_7_seed.ts

# Phase 8: Payouts & Financials
npx ts-node seeds/phase_8_seed.ts

# Phase 9: Admin Panel (Admin User & Pending Studios)
npx ts-node seeds/phase_9_seed.ts
```

**Admin Credentials (from Phase 9):**
*   **Email:** `admin@fitflix.lt`
*   **Password:** `Admin123!`

---

## 🏃‍♂️ Running the App

### Development Mode
Watch for file changes and auto-restart:
```bash
npm run start:dev
```
*Server will start on `http://localhost:3000`*

### Production Mode
Build and run the optimized bundle:
```bash
npm run build
npm run start:prod
```

### Debug Mode
Attach a debugger to the process:
```bash
npm run start:debug
```

---

## 🏗 Architecture Overview

We follow a **Domain-Driven Design (DDD)** approach within a Modular Monolith structure.

*   `src/modules/`: Contains feature-based modules (e.g., `Auth`, `Bookings`, `Studios`).
*   `src/common/`: Shared utilities, guards, filters, and interceptors.
*   `src/config/`: Centralized configuration using `ConfigModule`.
*   `prisma/schema.prisma`: Single source of truth for the database schema.

**Key Pattern:**
`Controller` (Http) ➡️ `Service` (Business Logic) ➡️ `PrismaService` (Data Access)

---

## 🧪 Testing & Quality

We adhere to strict quality standards ("7 Pillars of Quality").

### Run Tests
```bash
# Unit & Integration Tests
npm run test

# End-to-End (E2E) Tests
npm run test:e2e

# Security Audit Tests
npm run test:security
```

### Load Testing
We use **k6** for performance testing.
```bash
# Run Booking Stress Test (Checks concurrency)
npm run load:booking
```

---

## 🔌 API Documentation

Once the server is running, access the interactive Swagger/OpenAPI documentation at:

👉 **[http://localhost:3000/api](http://localhost:3000/api)**
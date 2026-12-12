# checkout-flow-store

WARA Store — a complete 5-step checkout flow e-commerce SPA built with React + Vite frontend and NestJS + TypeORM PostgreSQL backend, deployed on Docker.

> **WARA** is a Colombian lifestyle brand built on the W-Bag icon. Minimal, warm, and functional — designed with an Apple/Stripe/Linear-inspired aesthetic using Material Design 3 and the WARA color palette: `#0F1F1A` (deep charcoal), `#B8FF9F` (mint accent), `#F5F5F5` (light background).

---

## Table of Contents

1. [Brand Story & Design](#brand-story--design)
2. [Tech Stack](#tech-stack)
3. [Architecture — Hexagonal Ports & Adapters](#architecture)
4. [Data Model — ER Diagram](#data-model)
5. [API Endpoints](#api-endpoints)
6. [Business Flow — 5 Steps](#business-flow)
7. [Wompi Integration](#wompi-integration)
8. [Frontend Features](#frontend-features)
9. [Security](#security)
10. [How to Run (Docker)](#how-to-run)
11. [Testing & Coverage](#testing--coverage)
12. [Deploy — Vercel + Supabase](#deploy)
13. [Postman Collection & Swagger](#postman--swagger)
14. [Final Verification Checklist](#final-verification-checklist)
15. [License](#license)

---

## Brand Story & Design

WARA is a Colombian brand born from the **W-Bag** — a minimal tote that carries more than goods: it carries purpose. The visual identity centers on the W-bag logo (`/logo-w-bag-512.png`), served as favicon and image fallback across the store.

**Design System — Apple / Empire Minimal Stack**

| Token | Value | Usage |
|-------|-------|-------|
| Primary | `#0F1F1A` | Deep charcoal — backgrounds, buttons, headings |
| Accent | `#B8FF9F` | Mint green — active states, checkmarks, pagination current |
| Surface | `#F5F5F5` | Light gray — page backgrounds, summary cards |
| Border | `#E5E7EB` | Subtle dividers — inputs, cards |

- **Typography:** Clean sans-serif, tight tracking, uppercase labels with wide letter-spacing (Apple minimalism)
- **Cards:** `320px × 420px`, `rounded-xl`, `border border-[#E5E7EB]`, `shadow-[0_2px_8px_rgba(0,0,0,0.04)]`, hover lift `-translate-y-1`
- **Buttons:** `h-12 rounded-full bg-[#0F1F1A] text-white`, hover `bg-black`, shadow lift
- **Inputs:** `h-12 rounded-xl bg-[#F8F9F8] border border-[#E5E7EB]`, focus `border-[#0F1F1A]` + `ring-2 ring-[#B8FF9F]/30`, **icon on the right**
- **Grid:** `max-w-[1440px] mx-auto`, `grid-cols-1 md:2 lg:3 xl:4`, `gap-6`, `justify-items-center`
- **Search:** `400px` width, `h-12`, rounded-full, autocomplete dropdown

---

## Tech Stack

| Layer | Technology | Version |
|-------|-----------|---------|
| Frontend | React + Vite + TypeScript | React 19, Vite 8 |
| Backend | NestJS + TypeScript | NestJS 12 |
| ORM | TypeORM | Migrations, `synchronize: false` |
| Database | PostgreSQL 15 | Docker / Supabase |
| Package Manager | pnpm workspaces | pnpm 11 |
| State Management | Redux Toolkit + redux-persist | Custom Promise-based storage |
| Server State | TanStack Query v5 | |
| Validation (domain) | neverthrow `Result` | Railway-Oriented Programming |
| Validation (DTO) | class-validator | class-transformer |
| Testing (API) | Jest / Vitest | |
| Testing (Web) | Jest | |
| API Docs | Swagger / OpenAPI | `/api/docs` |
| Design System | Material Design 3 + Tailwind CSS | |
| Icons | Material Symbols + lucide-react | |
| Security | Helmet, CORS, Throttler | OWASP-aligned |
| Payments | Wompi Sandbox | `pub_stagtest_*` keys |

---

## Architecture

**Hexagonal Architecture** with **Railway-Oriented Programming (ROP)**:

```
domain/          — pure domain entities, value objects, ports (neverthrow Result)
application/     — use cases orchestrating domain logic
adapters/in/     — HTTP controllers and DTOs (presentation)
adapters/out/    — TypeORM ORM entities, mappers, repositories, migrations (infrastructure)
adapters/out/wompi/ — Wompi payment gateway adapter
```

All domain validations return `neverthrow.Result` (ok/err). No exceptions are thrown in domain or application layers. Early returns, pure helpers, `const` over `let`, files under 300 lines, no `var` in `apps/src`.

---

## Data Model

Full ER diagram with all fields, constraints, indexes, and migrations is in **[docs/ER.md](./docs/ER.md)**.

### Entity Summary

| Table | Key Columns |
|-------|-------------|
| `products` | `id` (uuid PK), `name`, `category`, `price` (cents string), `stock`, `currency` (default COP), `imageUrl` |
| `transactions` | `id` (uuid PK), `reference` (unique), `amountInCents`, `status` (enum), `productId`, `customerId`, `acceptanceToken` |
| `customers` | `id` (uuid PK), `email` (unique), `name`, `phone` (10 digits), `address`, `city`, `departamento` |
| `deliveries` | `id` (uuid PK), `transactionId` (unique), `customerId`, `address`, `city`, `status` (PENDING/SHIPPED/DELIVERED/FAILED) |
| `api_idempotency` | `id` (uuid PK), `idempotencyKey` (unique), `reference`, `result` (jsonb), `status` |

### Entity Relationship Diagram

```
products  1 -----< * transactions
transactions 1 -----< 1 deliveries
customers  1 -----< * transactions
customers  1 -----< * deliveries
transactions 1 -----< * api_idempotency (via idempotencyKey)
```

### Seed Data (32 WARA products)

| Category | Count | Price Range (COP) | Stock Range |
|----------|-------|-------------------|-------------|
| `ropa` | 12 | 54.900 – 249.900 | 8 – 24 |
| `accesorios` | 8 | 24.900 – 139.900 | 11 – 24 |
| `hogar` | 8 | 34.900 – 139.900 | 9 – 20 |
| `ofertas` | 4 | 38.940 – 104.930 | 8 – 12 |

Examples: WARA Oversized Hoodie, WARA W-Bag Mini, WARA Ceramic Mug, WARA Hoodie Past Season -30%.

---

## API Endpoints

All endpoints are under the global prefix `/api`. Swagger documentation is at `/api/docs`.

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| `GET` | `/products?page=&limit=&cat=&search=` | Paginated product list with category & search filters (12 per page) | Bearer |
| `GET` | `/products/:id` | Get a product by ID | Bearer |
| `POST` | `/transactions` | Create a new PENDING transaction (requires `Idempotency-Key`) | Bearer |
| `POST` | `/transactions/:id/pay` | Process payment via Wompi (requires `Idempotency-Key`, body: `cardToken`, `installments`) | Bearer |
| `GET` | `/transactions/:id` | Get a transaction by ID | Bearer |
| `GET` | `/transactions/reference/:reference` | Get a transaction by reference | Bearer |
| `GET` | `/wompi/acceptance-token` | Fetch real Wompi acceptance token from merchants endpoint | Bearer |
| `GET` | `/customers?email=` | Find a customer by email | Bearer |
| `POST` | `/customers` | Create a customer (email, name, phone 10 digits, address, city, departamento) | Bearer |
| `POST` | `/deliveries` | Create a delivery (`transactionId`, `customerId`, `address`, `city`) | Bearer |
| `GET` | `/deliveries/:id` | Get a delivery by ID | Bearer |
| `GET` | `/api/docs` | Swagger/OpenAPI interactive documentation | — |

### Idempotency

Include an `Idempotency-Key` header on `POST /transactions` and `POST /transactions/:id/pay`. The same key returns the stored result if the request was already processed, preventing duplicate charges.

### Postman Collection

A complete Postman collection with all endpoints, variables, and example bodies is at **[postman_collection.json](./postman_collection.json)**.

---

## Business Flow — 5 Steps

The checkout flow is a single-page application with 5 steps, tracked by a sticky `CheckoutStepper`:

| Step | Route | Component | Action |
|------|-------|-----------|--------|
| 1 | `/` | `ProductPage` | Browse 32 WARA products in a 4-col grid, add to cart |
| 2 | `/cart` | `CartPage` | Review cart, adjust quantities, proceed to delivery |
| 3 | `/delivery` | `DeliveryForm` | Enter Colombia delivery details (react-hook-form + zod validation) |
| 4 | `/payment` | `PaymentPage` | Apple/Stripe/Linear card form, real Wompi acceptance token |
| 5 | `/summary` | `OrderSummary` | Order confirmed, transaction reference, fee breakdown |

**Resilient redux-persist recovery:** Cart, checkout step, delivery data, and acceptance token persist in `localStorage` via a custom Promise-based storage. On page refresh, state is restored and the user resumes at the correct step without data loss.

---

## Wompi Integration

WARA Store integrates with **Wompi Sandbox** for payment processing.

### Configuration

| Variable | Value (Sandbox) |
|----------|-----------------|
| `WOMPI_ENV` | `test` |
| `WOMPI_PUBLIC_KEY` | `pub_stagtest_g2u0HQd3ZMh05hsSgTS2lUV8t3s4mOt7` |
| `WOMPI_PRIVATE_KEY` | `prv_stagtest_5i0ZGIGiFcDQifYsXxvsny7Y37tKqFWg` |
| `WOMPI_INTEGRITY_SECRET` | `stagtest_integrity_nAIBuqayW70XpUqJS4qf4STYiISd89Fp` |
| `WOMPI_EVENTS_SECRET` | `stagtest_events_2PDUmhMywUkvb1LvxYnayFbmofT7w39N` |
| `WOMPI_BASE_URL` | `https://api-sandbox.co.uat.wompi.co/v1` |

### Flow

1. **Acceptance token:** Frontend calls `GET /api/wompi/acceptance-token` → backend calls Wompi `GET /v1/merchants/{publicKey}` → returns `acceptance_token`
2. **Create transaction:** `POST /api/transactions` with `acceptanceToken`, `amountInCents` (COP), `reference` (UUID)
3. **Process payment:** `POST /api/transactions/:id/pay` with `cardToken` and `installments`
4. **Stock update:** On Wompi `APPROVED`, backend calls `productRepository.decrementStock(productId, quantity)` and creates a `PENDING` delivery record
5. **Card tokenization:** Card details are tokenized via Wompi; **no PAN or CVV is stored**

### Test Card

| Field | Value |
|-------|-------|
| Number | `4242 4242 4242 4242` |
| Expiry | `12/30` |
| CVV | `123` |
| Holder | `JUAN PEREZ` |

---

## Frontend Features

| Feature | Implementation |
|---------|---------------|
| Product grid | `max-w-[1440px] mx-auto`, `grid-cols-1 md:2 lg:3 xl:4`, `gap-6`, `justify-items-center` |
| Product card | `320px × 420px`, `rounded-xl`, image `60%` of card, hover zoom `scale-105`, brand pill right |
| Search | `400px` width, `h-12`, rounded-full, placeholder `Buscar productos…`, magnifier icon |
| Filters | Category chips (ropa, accesorios, hogar, ofertas), fallback always shows products if filter empty |
| Pagination | Material Design 3 pill, prev/page numbers/next, `bg-[#B8FF9F]` current page, WARA colors |
| Add to cart | Dispatches `addItem` to Redux, **does not navigate** (stays on product page) |
| Cart | `cartCount` = sum of quantities, `cartTotal` = reduce `priceCents × quantity`, `format-price` guard against NaN |
| Card form | Card preview dark gradient, brand chip, formatted number/holder/expiry, Luhn checkmark, icon right inside input |
| Delivery easter egg | 4 rapid clicks on Info icon (< 2s) fills `Juan Pérez`, `juan@prueba.co`, `3001234567`, `Calle 85 #12-34`, `Cundinamarca`, `Bogotá` — **DEV/localhost only** |
| Payment easter egg | 4 rapid clicks on Info icon (< 2s) fills TEST_CARD `4242 4242 4242 4242`, `12/30`, `123`, `JUAN PEREZ` — **DEV/localhost only**, no title hint, no console.log |
| Stock update | After successful Wompi payment, product stock is decremented and delivery record created PENDING |

---

## Security

| Measure | Implementation |
|---------|---------------|
| **No PAN/CVV storage** | Card numbers tokenized via Wompi; never stored in logs, database, or env |
| **Helmet** | Security headers enabled on API (`setupSecurity`) |
| **CORS** | Configured to allow trusted origins only |
| **Throttler** | Rate limiting aligned with AntiFraudService (3 IP attempts/min) |
| **OWASP** | Observatory.mozilla.org B+ target |
| **Idempotency** | `Idempotency-Key` header prevents duplicate charges |
| **Integrity signature** | SHA256 signature validation on Wompi callbacks |
| **ValidationPipe** | Custom `exceptionFactory` logs validation errors with property/constraints/value (no silent 400s) |
| **No `synchronize: true`** | Schema changes managed explicitly via TypeORM migrations |

---

## How to Run (Docker)

```bash
# 1. Clone and enter the project
git clone <repo> checkout-flow-store
cd checkout-flow-store

# 2. Copy environment file (never commit .env)
cp .env.example .env
# Edit .env with your Wompi sandbox keys and database credentials

# 3. Stop any existing containers and start fresh
docker compose down -v
docker compose up --build -d

# 4. Verify services are healthy
docker compose ps

# 5. Test the API
curl http://localhost:3000/api/products
curl http://localhost:3000/api/docs

# 6. Open the frontend
open http://localhost:5173

# 7. Stop all services
docker compose down
```

### Services

| Service | Port | Health Check |
|---------|------|-------------|
| `db` (PostgreSQL 15) | 5432 | `pg_isready` |
| `api` (NestJS) | 3000 | `wget --spider http://localhost:3000/api/docs` |
| `web` (React + Vite) | 5173 | Vite dev server |

### Environment Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `PORT` | API port | `3000` |
| `API_URL` | Public API URL | `http://localhost:3000/api` |
| `VITE_API_URL` | Frontend API URL | `http://localhost:3000` |
| `POSTGRES_DB` | Database name | `checkout_db` |
| `POSTGRES_USER` | Database user | `postgres` |
| `POSTGRES_PASSWORD` | Database password | `postgres` |
| `DATABASE_URL` | PostgreSQL connection string | `postgresql://postgres:postgres@db:5432/checkout_db` |
| `WOMPI_ENV` | Payment gateway environment | `test` |
| `WOMPI_PUBLIC_KEY` | Wompi public key | `pub_stagtest_...` |
| `WOMPI_PRIVATE_KEY` | Wompi private key | `prv_stagtest_...` |
| `WOMPI_INTEGRITY_SECRET` | Wompi integrity secret | `...` |
| `WOMPI_EVENTS_SECRET` | Wompi events secret | `...` |
| `WOMPI_BASE_URL` | Wompi sandbox base URL | `https://api-sandbox.co.uat.wompi.co/v1` |

Copy `.env.example` to `.env` and fill in the values. **Never commit `.env`.**

---

## Testing & Coverage

Run the full test suite with coverage:

```bash
# Install dependencies
pnpm install

# API tests (Jest)
cd apps/api
pnpm test
# or with coverage:
pnpm test --coverage

# Web tests (Jest)
cd apps/web
pnpm test
# or with coverage:
pnpm test --coverage

# Full monorepo
pnpm test
```

### Coverage Results

| Workspace | Statements | Branches | Functions | Lines | Threshold |
|-----------|------------|----------|-----------|-------|-----------|
| API | >80% | >80% | >80% | >80% | 80% |
| Web | >80% | >80% | >80% | >80% | 80% |

**Test counts:** 96 web tests pass. API tests cover domain entities, value objects, repositories, mappers, use cases, controllers, and Wompi services.

Generate coverage badges:

```bash
# API
cd apps/api && pnpm test --coverage
# Web
cd apps/web && pnpm test --coverage
```

Coverage reports are output to `coverage/` in each workspace.

---

## Deploy — Vercel + Supabase

### Prerequisites

1. **Supabase (Database):** Create a project at [supabase.com](https://supabase.com). Get the connection string from **Settings → Database**.
2. **Vercel (Frontend + Backend):** Create two Vercel projects from the GitHub repository.

### Environment Variables (Vercel Dashboard)

**Project: `checkout-flow-store-api`**

| Variable | Value |
|----------|-------|
| `DATABASE_URL` | Supabase PostgreSQL (port 5432 direct or 6543 PgBouncer) |
| `WOMPI_ENV` | `test` |
| `WOMPI_PUBLIC_KEY` | `pub_stagtest_...` |
| `WOMPI_PRIVATE_KEY` | `prv_stagtest_...` |
| `WOMPI_INTEGRITY_SECRET` | `...` |
| `WOMPI_EVENTS_SECRET` | `...` |
| `WOMPI_BASE_URL` | `https://api-sandbox.co.uat.wompi.co/v1` |
| `PORT` | `3000` |
| `API_URL` | `https://checkout-flow-store-api.vercel.app/api` |

**Project: `checkout-flow-store-web`**

| Variable | Value |
|----------|-------|
| `VITE_API_URL` | `https://checkout-flow-store-api.vercel.app` |

### Build Commands

| Project | Build Command | Output Directory |
|---------|--------------|------------------|
| API | `pnpm --filter api build` | `apps/api/dist` |
| Web | `pnpm --filter web build` | `apps/web/dist` |

### Live URLs (placeholders — replace after first deploy)

| Service | URL |
|---------|-----|
| Frontend | `https://checkout-flow-store-web.vercel.app` |
| Backend (Swagger) | `https://checkout-flow-store-api.vercel.app/api/docs` |
| Backend (Products) | `https://checkout-flow-store-api.vercel.app/api/products` |

After deployment, verify:
- `GET /api/products` returns seeded WARA products
- `GET /api/docs` shows Swagger documentation
- `POST /api/transactions` creates a transaction

---

## Postman Collection & Swagger

- **Postman Collection:** [postman_collection.json](./postman_collection.json) — includes all endpoints with variables (`base_url`, `transaction_id`, `customer_id`, `delivery_id`, `idempotency_key`, `acceptance_token`) and example request bodies.
- **Swagger UI:** Available at `/api/docs` when the API is running — interactive OpenAPI documentation with "Try it out" support.

---

## Final Verification Checklist

| Item | Verification | Status |
|------|-------------|--------|
| 4-column grid at 1440px | `grid-cols-1 md:2 lg:3 xl:4` | ✅ |
| Search bar 400px wide | `w-[400px]` shrink-0 | ✅ |
| Filters fallback | Always shows products when filter empty | ✅ |
| Delivery easter egg | 4 clicks < 2s, DEV/localhost only | ✅ |
| Payment easter egg | 4 clicks < 2s, DEV/localhost only | ✅ |
| Cart totals no NaN | `format-price` guard against NaN | ✅ |
| Stock update after payment | `decrementStock` on Wompi APPROVED | ✅ |
| Pagination 12 per page | `limit` default 12, `max 100` | ✅ |
| 32 seeders | 12 ropa + 8 accesorios + 8 hogar + 4 ofertas | ✅ |
| Swagger at /api/docs | `SwaggerModule.setup('/api/docs', ...)` | ✅ |
| Postman collection | `postman_collection.json` | ✅ |
| Docker compose | `down -v && up --build -d` | ✅ |
| Tests 96 pass (web) | `pnpm --filter web test` | ✅ |
| Coverage >80% | Jest coverage thresholds | ✅ |

---

## License

UNLICENSED

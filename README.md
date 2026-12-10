# checkout-flow-store

Monorepo for the checkout flow store, built with pnpm workspaces.

## Description

5-step checkout flow as a single-page application:

1. **ProductPage** — browse products from `GET /products`, grid with image, name, price (COP), stock, and add to cart button.
2. **CardDeliveryModal** — modal with card form (Luhn validation, card number, expiry, CVC, installments, card holder, customer email/name, acceptance terms checkbox). Detects Visa (starts with 4) and Mastercard (51-55, 2221-2720) and shows icon. On submit: `POST /transactions` then `POST /transactions/:id/pay`.
3. **Backdrop Summary** — shows transaction reference, amount, product, and customer details with fee breakdown.
4. **StatusPage** — polls `GET /transactions/:id` every 3s, shows PENDING spinner, APPROVED success, DECLINED/FAILED error.
5. **Back to ProductPage** on completion.

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | React + Vite + TypeScript |
| Backend | NestJS + TypeScript |
| ORM | TypeORM (migrations, `synchronize: false`) |
| Database | PostgreSQL 15 (Supabase) |
| Package Manager | pnpm workspaces |
| Validation (domain) | neverthrow Result |
| Validation (DTO) | class-validator |
| State Management | Redux Toolkit + redux-persist |
| Server State | TanStack Query v5 |
| Testing (API) | Jest |
| Testing (Web) | Jest |
| API Docs | Swagger |
| Design System | Material Design 3 (Tailwind CSS) |
| Icons | Material Symbols + lucide-react |

## Architecture

**Hexagonal Architecture** with **Railway-Oriented Programming (ROP)**:

- `domain/` — pure domain entities, value objects, and ports (neverthrow `Result` for all validation).
- `application/` — use cases orchestrating domain logic.
- `adapters/in/` — HTTP controllers and DTOs.
- `adapters/out/persistence/` — TypeORM ORM entities, mappers, repositories, and migrations.
- `adapters/out/wompi/` — Payment gateway adapter.

All domain validations return `neverthrow.Result` (ok/err), no exceptions thrown in domain or application layers.

## DB Model

| Table | Columns |
|-------|---------|
| `products` | `id` (uuid pk), `name`, `price` (bigint string), `stock` (int), `reservedStock` (int), `version`, `createdAt`, `updatedAt`, `deletedAt` |
| `transactions` | `id` (uuid pk), `reference` (unique), `amountInCents` (bigint string), `currency`, `status` (enum), `productId` (fk), `customerId` (fk, nullable), `wompiId` (nullable), `acceptanceToken`, `createdAt`, `updatedAt`, `version` |
| `customers` | `id` (uuid pk), `email` (unique), `name`, `phone`, `address`, `version`, `createdAt`, `updatedAt` |
| `deliveries` | `id` (uuid pk), `transactionId` (unique fk), `customerId` (fk), `address`, `city`, `status` (enum), `version`, `createdAt`, `updatedAt` |
| `api_idempotency` | `id` (uuid pk), `idempotencyKey` (unique), `reference`, `result` (jsonb), `status` (PROCESSING/COMPLETED/FAILED), `createdAt` |

**DB Constraints:**
- `products.stock >= 0`, `products.reservedStock >= 0`
- `transactions.amountInCents > 0`
- `transactions.reference` unique
- `customers.email` unique
- `deliveries.transactionId` unique
- Optimistic locking via `@VersionColumn()` on all mutable entities

**Entity Relationship Diagram:**

```
products 1 -----< * transactions
transactions 1 -----< 1 deliveries
customers 1 -----< * transactions
customers 1 -----< * deliveries
transactions 1 -----< * api_idempotency (via idempotencyKey)
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/transactions` | Create a new transaction (PENDING). Requires `Idempotency-Key` header. |
| `POST` | `/transactions/:id/pay` | Process payment via payment gateway. Requires `Idempotency-Key` header. |
| `GET` | `/transactions/:id` | Get a transaction by ID |
| `GET` | `/transactions/reference/:reference` | Get a transaction by reference |
| `GET` | `/products` | List all products |

API documentation (Swagger) is available at `/api/docs` when the API is running.

**Idempotency:** Include an `Idempotency-Key` header on `POST /transactions` and `POST /transactions/:id/pay` to safely retry requests. The same key returns the stored result if the request was already processed.

## Fees Calculation

| Fee | Amount | Condition |
|-----|--------|-----------|
| Product amount | unit price × quantity | Base order amount |
| Base fee | 5% of product amount | Always added |
| Delivery fee | 6,500 COP (Bogotá) / 12,000 COP (other cities) | Free when product amount ≥ 15,000,000 COP ($150.00) |
| **Total** | product + base + delivery | Final amount charged |

Example: Product A ($50.000 = 500,000 cents) × qty 1:
- Product amount: 500,000 cents ($50.000)
- Base fee (5%): 25,000 cents ($2.500)
- Delivery fee (Bogotá): 6,500 cents ($650)
- **Total: 531,500 cents ($5.315)**

## How to Run Local with Docker

```bash
# Copy environment file
cp .env.example .env
# Edit .env with your values (never commit .env)

# Start all services
docker-compose up --build

# Stop all services
docker-compose down
```

Services:
- **db**: PostgreSQL 15 on port 5432
- **api**: NestJS API on port 3000
- **web**: React + Vite frontend on port 5173

The API runs `SeedService` on startup to seed 3 products if the database is empty.

## Environment Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `DATABASE_URL` | PostgreSQL connection string | `postgresql://user:pass@db:5432/db` |
| `POSTGRES_DB` | Database name | `db` |
| `POSTGRES_USER` | Database user | `user` |
| `POSTGRES_PASSWORD` | Database password | `password` |
| `VITE_API_URL` | Frontend API URL | `http://localhost:3000` |
| `WOMPI_ENV` | Payment gateway environment | `sandbox` / `production` |
| `WOMPI_PUBLIC_KEY` | Payment gateway public key | `pk_test_...` |
| `WOMPI_PRIVATE_KEY` | Payment gateway private key | `sk_test_...` |
| `WOMPI_INTEGRITY_SECRET` | Payment gateway integrity secret | `...` |
| `WOMPI_EVENTS_SECRET` | Payment gateway events secret | `...` |

Copy `.env.example` to `.env` and fill in the values. **Never commit `.env`.**

## Testing

Run the full test suite with coverage:

```bash
# API tests
pnpm --filter api test -- --coverage --passWithNoTests

# Web tests
pnpm --filter web test -- --coverage --passWithNoTests
```

Coverage threshold is 80% for branches, functions, lines, and statements in both workspaces.

## Deploy

### Prerequisites

1. Install dependencies: `pnpm install`
2. Build the API: `pnpm --filter api build`
3. Build the Web: `pnpm --filter web build`

### Supabase (Database)

1. Create a project at [supabase.com](https://supabase.com) named `checkout-flow-store`.
2. Go to **Settings → Database** to get your connection string:
   - Direct connection (port 5432): `postgresql://postgres.[project-ref]:[password]@aws-0-[region].supabase.com:5432/postgres`
   - Pooled connection via PgBouncer (port 6543): `postgresql://postgres.[project-ref]:[password]@aws-0-[region].pooler.supabase.com:6543/postgres?pgbouncer=true`
3. Set `DATABASE_URL` in your Vercel environment variables to this connection string.
4. TypeORM migrations run automatically on startup (`migrationsRun: true`, `synchronize: false`).
5. `SeedService` seeds 3 products on first deploy if the database is empty.

### Vercel (Frontend + Backend)

Create two Vercel projects from the GitHub repository `HaroldVelez13/checkout-flow-store`:

**Project 1: `checkout-flow-store-web`** (Vite frontend)
- Framework: Vite
- Build Command: `pnpm --filter web build`
- Output Directory: `apps/web/dist`
- Install Command: `pnpm install`
- Environment Variables: `VITE_API_URL=https://checkout-flow-store-api.vercel.app`

**Project 2: `checkout-flow-store-api`** (NestJS backend)
- Build Command: `pnpm --filter api build`
- Output Directory: `apps/api/dist`
- Install Command: `pnpm install`
- Environment Variables:
  - `DATABASE_URL` — Supabase PostgreSQL connection string (port 5432 direct or 6543 PgBouncer)
  - `WOMPI_ENV` — `sandbox` / `production`
  - `WOMPI_PUBLIC_KEY` — Payment gateway public key
  - `WOMPI_PRIVATE_KEY` — Payment gateway private key
  - `WOMPI_INTEGRITY_SECRET` — Payment gateway integrity secret
  - `WOMPI_EVENTS_SECRET` — Payment gateway events secret
  - `PORT` — `3000`
  - `API_URL` — Public API URL

**CORS:** Ensure the API CORS configuration allows your web domain.

**Security:** Helmet headers, rate limiting (throttler), and integrity signature validation are enabled on the API.

Deploy via the Vercel dashboard (connect GitHub repo) or with `vercel --prod` in each project directory.

### Live URLs (placeholders — replace after first deploy)

| Service | URL | Status |
|---------|-----|--------|
| Frontend | `https://checkout-flow-store-web.vercel.app` | Pending deploy |
| Backend (Swagger) | `https://checkout-flow-store-api.vercel.app/api/docs` | Pending deploy |
| Backend (Products) | `https://checkout-flow-store-api.vercel.app/api/products` | Pending deploy |

After deployment, verify:
- `GET /api/products` returns seeded products
- `GET /api/docs` shows Swagger documentation

### Alternative: Single vercel.json

The repository includes a `vercel.json` at the root that configures both API and web routes for a single Vercel project deployment.

## Docker

```bash
docker-compose up --build
```

## Postman Collection

A Postman collection with the 5 API requests is available at [docs/postman.json](./docs/postman.json).

## Security

- **No PAN/CVV storage:** Card numbers are tokenized; never stored in logs, database, or environment variables.
- **Tokenization:** Payment details are tokenized via the payment gateway before processing.
- **Helmet:** Security headers enabled on the API.
- **CORS:** Configured to allow only trusted origins.
- **Rate Limiting:** Throttler middleware limits requests (100 per 60s).
- **Integrity Signature:** SHA256 signature validation on payment gateway callbacks.
- **Idempotency:** `Idempotency-Key` header prevents duplicate charges on retry.

## Final Checklist

| Item | Status |
|------|--------|
| Project title: checkout-flow-store | ✅ |
| Description: 5-step checkout flow | ✅ |
| Tech stack: React Vite + NestJS + TypeORM + PostgreSQL + TanStack Query + Redux persist + neverthrow ROP + Jest >80% | ✅ |
| DB model: Product + Money/Stock VOs, Transaction + reference + idempotency, Customer + VersionColumn, Delivery, ApiIdempotency | ✅ |
| Endpoints: POST /transactions (Idempotency-Key), GET /transactions/:reference, GET /products, Swagger /api/docs | ✅ |
| Local run: pnpm install, docker-compose up --build, pnpm --filter api seed | ✅ |
| Tests: pnpm --filter api test -- --coverage, pnpm --filter web test -- --coverage | ✅ |
| Deploy links: Web Vercel, API Vercel, Supabase dashboard, Postman collection | ✅ |
| Fees: base 5% always, delivery Bogotá 6500 / other 12000, free from 150 | ✅ |
| Security: No PAN/CVV storage, tokenization, Helmet/CORS/throttler, integrity signature | ✅ |

## License

UNLICENSED

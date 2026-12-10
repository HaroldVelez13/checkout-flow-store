# checkout-flow-store

Monorepo for the checkout flow store, built with pnpm workspaces.

## Description

5-step checkout flow as a single-page application:

1. **ProductPage** — browse products from `GET /products`, grid with image, name, price (COP), stock, and add to cart button.
2. **CardDeliveryModal** — modal with card form (Luhn validation, card number, expiry, CVC, installments, card holder, customer email/name, acceptance token checkbox from Wompi merchants endpoint). Detects Visa (starts with 4) and Mastercard (51-55, 2221-2720) and shows icon. On submit: `POST /transactions` then `POST /transactions/:id/pay`.
3. **Backdrop Summary** — shows transaction reference, amount, product, and customer details.
4. **StatusPage** — polls `GET /transactions/:id` every 3s, shows PENDING spinner, APPROVED success, DECLINED/FAILED error.
5. **Back to ProductPage** on completion.

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | React + Vite + TypeScript |
| Backend | NestJS + TypeScript |
| ORM | TypeORM |
| Package Manager | pnpm workspaces |
| Database | PostgreSQL |
| Validation (domain) | neverthrow Result |
| Validation (DTO) | class-validator |
| State Management | Redux Toolkit + redux-persist |
| Testing (API) | Jest |
| Testing (Web) | Jest |
| API Docs | Swagger |

## Architecture

**Hexagonal Architecture** with **Railway-Oriented Programming (ROP)**:

- `domain/` — pure domain entities, value objects, and ports (neverthrow `Result` for all validation).
- `application/` — use cases orchestrating domain logic.
- `adapters/in/` — HTTP controllers and DTOs.
- `adapters/out/persistence/` — TypeORM ORM entities, mappers, and repositories.
- `adapters/out/wompi/` — Wompi payment gateway adapter.

All domain validations return `neverthrow.Result` (ok/err), no exceptions thrown in domain or application layers.

## DB Model

| Table | Columns |
|-------|---------|
| `products` | `id` (uuid pk), `name`, `price` (bigint), `stock` (int), `reservedStock` (int), `version`, `createdAt`, `updatedAt`, `deletedAt` |
| `transactions` | `id` (uuid pk), `reference` (unique), `amountInCents` (bigint), `currency`, `status` (enum), `productId` (fk), `customerId` (fk, nullable), `wompiId` (nullable), `acceptanceToken`, `createdAt`, `updatedAt`, `version` |
| `customers` | `id` (uuid pk), `email` (unique), `name`, `phone`, `address`, `createdAt`, `updatedAt` |
| `deliveries` | `id` (uuid pk), `transactionId` (unique fk), `customerId` (fk), `address`, `city`, `status` (enum), `version`, `createdAt`, `updatedAt` |

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/transactions` | Create a new transaction (PENDING) |
| `POST` | `/transactions/:id/pay` | Process payment via Wompi gateway |
| `GET` | `/transactions/:id` | Get a transaction by ID |
| `GET` | `/transactions/reference/:reference` | Get a transaction by reference |
| `GET` | `/products` | List all products |

API documentation (Swagger) is available at `/api/docs` when the API is running.

## How to Run Local with Docker

```bash
# Copy environment file
cp .env.example .env
# Edit .env with your values

# Start all services
docker-compose up --build

# Stop all services
docker-compose down
```

Services:
- **db**: PostgreSQL 15 on port 5432
- **api**: NestJS API on port 3000
- **web**: React + Vite frontend on port 5173

## Environment Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `DATABASE_URL` | PostgreSQL connection string | `postgresql://user:pass@db:5432/db` |
| `POSTGRES_DB` | Database name | `db` |
| `POSTGRES_USER` | Database user | `user` |
| `POSTGRES_PASSWORD` | Database password | `password` |
| `WOMPI_ENV` | Wompi environment | `sandbox` / `production` |
| `WOMPI_PUBLIC_KEY` | Wompi public key | `pk_test_...` |
| `WOMPI_PRIVATE_KEY` | Wompi private key | `sk_test_...` |
| `WOMPI_INTEGRITY_SECRET` | Wompi integrity secret | `...` |
| `WOMPI_EVENTS_SECRET` | Wompi events secret | `...` |
| `VITE_API_URL` | Frontend API URL | `http://localhost:3000` |

Copy `.env.example` to `.env` and fill in the values.

## Postman Collection

A Postman collection with the 5 API requests is available at [docs/postman.json](./docs/postman.json).

## Deploy

### Prerequisites

1. Install dependencies: `pnpm install`
2. Build the API: `pnpm --filter api build`
3. Build the Web: `pnpm --filter web build`

### Frontend (Vercel)

Deploy `apps/web` to Vercel:
```bash
vercel --prod
```
Set `VITE_API_URL` to your production API URL (e.g., `https://checkout-flow-store-api.vercel.app`).

Production URL placeholder: **https://checkout-flow-store-web.vercel.app**

### Backend (Vercel + Supabase)

1. Provision a PostgreSQL 15 database on Supabase.
2. Run `supabase link` to connect your project.
3. Deploy `apps/api` to Vercel:
```bash
vercel --prod
```
Set all environment variables from `.env.example`, including `DATABASE_URL` pointing to your Supabase PostgreSQL.

Production URL placeholder: **https://checkout-flow-store-api.vercel.app/api/docs** (Swagger UI)

### Docker

```bash
docker-compose up --build
```

Services:
- **db**: PostgreSQL 15 on port 5432
- **api**: NestJS API on port 3000
- **web**: React + Vite frontend on port 5173

## Testing

Run the full test suite with coverage:

```bash
# API tests
pnpm --filter api test -- --coverage --passWithNoTests

# Web tests
pnpm --filter web test -- --coverage --passWithNoTests
```

Coverage threshold is 80% for branches, functions, lines, and statements in both workspaces.

## Final Checklist

| Item | Status |
|------|--------|
| Product entity + Money/Stock VOs | ✅ |
| Transaction status transitions | ✅ |
| Customer Delivery entities | ✅ |
| TypeORM entities, mappers, repositories | ✅ |
| Wompi adapter: merchants, tokenization, transactions, SHA256 signature | ✅ |
| Controllers: ValidationPipe, Swagger, Helmet, CORS | ✅ |
| Seed 3 products (A $50.000, B $100.000, C $25.000 COP) | ✅ |
| Frontend 5 screens flow (ProductPage → CardDeliveryModal → Summary → Status → ProductPage) | ✅ |
| Luhn validation | ✅ |
| Visa/Mastercard detection | ✅ |
| Redux Toolkit + redux-persist | ✅ |
| Jest coverage >80% (API ~94%, Web ~98%) | ✅ |
| Docker compose: 3 services (db, api, web) | ✅ |
| Postman collection: docs/postman.json | ✅ |

## License

UNLICENSED

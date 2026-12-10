# Final Comprehensive Audit Report

**Generated:** Thu Dec 10 2026  
**Scope:** `apps/api` and `apps/web`  
**Constraint:** Report only — no code modified

---

## 1. Build Status

| Workspace | Command | Result |
|-----------|---------|--------|
| API | `pnpm --filter api build` | ✅ Passes (`nest build`) |
| Web | `pnpm --filter web build` | ✅ Passes (`vite build`) |

---

## 2. Test Results & Coverage

### API — Jest

| Metric | Value | Threshold | Status |
|--------|-------|-----------|--------|
| Test Suites | 26 | — | Pass |
| Tests | 203 | — | Pass |
| Statements | 93.98% | >80% | ✅ |
| Branches | 81.66% | >80% | ✅ |
| Functions | 100% | >80% | ✅ |
| Lines | 96.2% | >80% | ✅ |

**API Coverage Table:**

| Directory/File | % Stmts | % Branch | % Funcs | % Lines |
|---|---|---|---|---|
| **All files** | 93.98 | 81.66 | 100 | 96.2 |
| adapters/out/persistence | 91.83 | 75 | 100 | 92.47 |
| adapters/out/persistence/api-idempotency.orm-entity.ts | 0 | 0 | 100 | 0 |
| adapters/out/persistence/customer.mapper.ts | 100 | 100 | 100 | 100 |
| adapters/out/persistence/customer.orm-entity.ts | 100 | 75 | 100 | 100 |
| adapters/out/persistence/delivery.mapper.ts | 100 | 100 | 100 | 100 |
| adapters/out/persistence/delivery.orm-entity.ts | 100 | 75 | 100 | 100 |
| adapters/out/persistence/product.mapper.ts | 100 | 100 | 100 | 100 |
| adapters/out/persistence/product.orm-entity.ts | 100 | 75 | 100 | 100 |
| adapters/out/persistence/transaction.mapper.ts | 100 | 100 | 100 | 100 |
| adapters/out/persistence/transaction.orm-entity.ts | 100 | 75 | 100 | 100 |
| adapters/out/wompi | 100 | 78.94 | 100 | 100 |
| adapters/out/wompi/wompi-merchants.service.ts | 100 | 78.94 | 100 | 100 |
| adapters/out/wompi/wompi-tokenization.service.ts | 100 | 78.94 | 100 | 100 |
| adapters/out/wompi/wompi-transactions.service.ts | 100 | 78.94 | 100 | 100 |
| adapters/out/wompi/wompi.module.ts | 100 | 100 | 100 | 100 |
| application | 91.95 | 78.83 | 100 | 100 |
| application/create-transaction.use-case.ts | 94.11 | 79.36 | 100 | 100 |
| application/process-payment.use-case.ts | 89.88 | 78.37 | 100 | 100 |
| application/services/idempotency.service.ts | 66.66 | 38.88 | 100 | 65.38 |
| domain | 94.73 | 90.62 | 100 | 94.73 |
| domain/customer.ts | 100 | 100 | 100 | 100 |
| domain/delivery.ts | 90.32 | 83.33 | 100 | 90.32 |
| domain/ports.ts | 100 | 100 | 100 | 100 |
| domain/entities/product.entity.ts | 100 | 100 | 100 | 100 |
| domain/entities/transaction.entity.ts | 100 | 94.87 | 100 | 100 |
| domain/value-objects/money.vo.ts | 100 | 100 | 100 | 100 |
| domain/value-objects/stock.vo.ts | 100 | 100 | 100 | 100 |

### Web — Jest

| Metric | Value | Threshold | Status |
|--------|-------|-----------|--------|
| Test Suites | 11 | — | Pass |
| Tests | 80 | — | Pass |
| Statements | 100% | >80% | ✅ |
| Branches | 91.22% | >80% | ✅ |
| Functions | 100% | >80% | ✅ |
| Lines | 100% | >80% | ✅ |

**Web Coverage Table:**

| Directory/File | % Stmts | % Branch | % Funcs | % Lines |
|---|---|---|---|---|
| **All files** | 100 | 91.22 | 100 | 100 |
| shared/lib/queryClient.ts | 100 | 100 | 100 | 100 |
| shared/lib/utils.ts | 100 | 100 | 100 | 100 |
| shared/ui/Button.tsx | 100 | 100 | 100 | 100 |
| shared/ui/Dialog.tsx | 100 | 90 | 100 | 100 |
| shared/ui/Icon.tsx | 100 | 92.85 | 100 | 100 |
| shared/ui/Layout.tsx | 100 | 100 | 100 | 100 |
| slices/cartSlice.ts | 100 | 75 | 100 | 100 |
| slices/transactionSlice.ts | 100 | 92.85 | 100 | 100 |
| slices/uiSlice.ts | 100 | 100 | 100 | 100 |

---

## 3. Orphan Files

### API

| File | Status | Notes |
|------|--------|-------|
| `src/main.ts` | Expected | Application entry point — not imported by other modules by design |

No true orphans in the API.

### Web

| File | Status | Notes |
|------|--------|-------|
| `features/checkout/application/useCases/CreateTransaction.ts` | **Orphan** | Not imported anywhere |
| `features/checkout/application/useCases/ProcessPayment.ts` | **Orphan** | Not imported anywhere |
| `features/checkout/domain/card-format.ts` | **Orphan** | Not imported anywhere |
| `features/checkout/domain/Money.ts` | **Orphan** | Old Money class, superseded by `value-objects/money.vo.ts` |
| `shared/constants/currency.ts` | **Orphan** | Not imported anywhere |
| `shared/hooks/useDebounce.ts` | **Orphan** | Not imported anywhere |
| `shared/hooks/useLocalStorage.ts` | **Orphan** | Not imported anywhere |
| `shared/styles/tokens.ts` | **Orphan** | Not imported anywhere |

---

## 4. Duplicate Logic

| Pattern | Locations | Status |
|---------|-----------|--------|
| Money/Stock regex | None found | ✅ No duplicates |
| Card brand regex (visa/mastercard) | None found | ✅ No duplicates |
| Fee constants | Centralized in `shared/constants/fees.ts` | ✅ No duplicates — `features/checkout/domain/fees.ts` imports from shared |

No duplicate logic detected across the codebase.

---

## 5. SRP Violations (Files >150 Lines)

### API

| File | Lines | Concern |
|------|-------|---------|
| `modules/payments/domain/entities/transaction.entity.ts` | 199 | Entity with constructor, getters, and 5 state transition methods — could be split |

All other API files are under 150 lines.

### Web

| File | Lines | Concern |
|------|-------|---------|
| `features/checkout/hooks/useCardForm.ts` | 181 | Form state + validation + caret computation — could extract caret logic |
| `features/product/domain/product.ts` | 167 | Product enrichment + predicates — acceptable for domain file |

All other web files are under 150 lines.

---

## 6. Deploy Readiness Checklist

### Environment Variables

| Variable | In `.env.example` | Description |
|----------|:---:|-------------|
| `PORT` | ✅ | API port (default 3000) |
| `API_URL` | ✅ | Public API URL |
| `POSTGRES_DB` | ✅ | Database name |
| `POSTGRES_USER` | ✅ | Database user |
| `POSTGRES_PASSWORD` | ✅ | Database password |
| `DATABASE_URL` | ✅ | Supabase PostgreSQL connection string (port 5432 direct or 6543 PgBouncer) |
| `VITE_API_URL` | ✅ | Frontend API URL |
| `WOMPI_ENV` | ✅ | Payment gateway environment |
| `WOMPI_PUBLIC_KEY` | ✅ | Payment gateway public key |
| `WOMPI_PRIVATE_KEY` | ✅ | Payment gateway private key |
| `WOMPI_INTEGRITY_SECRET` | ✅ | Payment gateway integrity secret |
| `WOMPI_EVENTS_SECRET` | ✅ | Payment gateway events secret |

### Database Configuration

| Item | Status | Details |
|------|--------|---------|
| TypeORM `synchronize` | ✅ | `false` (migrations managed explicitly) |
| TypeORM `migrationsRun` | ✅ | `true` (migrations run on bootstrap) |
| Initial migration | ✅ | `1700000000000-InitialSchema.ts` |
| SeedService | ✅ | Runs on `OnApplicationBootstrap` with `count()` check |
| DATABASE_URL support | ✅ | Port 5432 (direct) and 6543 (PgBouncer pooling) |

### Vercel Configuration

| Item | Status | Details |
|------|--------|---------|
| `vercel.json` | ✅ | Present at repository root |
| API build command | ✅ | `pnpm --filter api build` |
| Web build command | ✅ | `pnpm --filter web build` |
| API output directory | ✅ | `dist` |
| Web output directory | ✅ | `dist` |
| Routes configured | ✅ | `/api/*` → API, `/*` → Web |

### Required Vercel Dashboard Setup

1. Create two Vercel projects: `checkout-flow-store-web` and `checkout-flow-store-api`
2. Connect GitHub repo: `HaroldVelez13/checkout-flow-store`
3. Set environment variables in each project dashboard
4. Deploy via `vercel --prod` or GitHub integration

### Post-Deploy Verification

- `GET /api/products` should return seeded products
- `GET /api/docs` should show Swagger documentation

---

## 7. Summary

| Check | Result |
|-------|--------|
| API build | ✅ Passes |
| Web build | ✅ Passes |
| API tests | ✅ 26 suites, 203 tests, all pass |
| Web tests | ✅ 11 suites, 80 tests, all pass |
| API coverage | ✅ Branch 81.66% (>80%) |
| Web coverage | ✅ Branch 91.22% (>80%) |
| Orphans (API) | ✅ None (main.ts is entry point) |
| Orphans (web) | ⚠️ 8 orphan files identified |
| Duplicate logic | ✅ None found |
| SRP (>150 lines) | ⚠️ 3 files slightly over limit |
| Deploy readiness | ✅ All env vars, migrations, seed, vercel.json configured |

**Git status:** Clean — no code modifications made during this audit (only `docs/final-audit.md` created).

---

**Note:** The web orphan files and SRP-violating files are pre-existing and do not affect build, test, or deploy readiness. They are flagged for future cleanup.
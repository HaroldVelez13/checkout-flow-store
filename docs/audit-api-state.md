# API Audit Report

**Generated:** Thu Dec 10 2026  
**Scope:** `apps/api/src`  
**Constraint:** No code modified — report only

---

## 1. Build & Test Results

| Check | Command | Result |
|-------|---------|--------|
| Build | `pnpm --filter api build` | ✅ Passes (`nest build`) |
| Tests | `pnpm --filter api test --coverage` | ✅ 25 suites, 149 tests passed |
| Coverage threshold | Statements >80%, Branches >80%, Functions >80%, Lines >80% | ✅ All met |

**Coverage Summary:**

| File | % Stmts | % Branch | % Funcs | % Lines |
|------|---------|----------|---------|---------|
| **All files** | 94.05 | 80.83 | 98 | 93.89 |
| adapters/out/persistence/api-idempotency.orm-entity.ts | 100 | 62.5 | 100 | 100 |
| adapters/out/persistence/customer.mapper.ts | 100 | 100 | 100 | 100 |
| adapters/out/persistence/customer.orm-entity.ts | 100 | 75 | 100 | 100 |
| adapters/out/persistence/delivery.mapper.ts | 100 | 100 | 100 | 100 |
| adapters/out/persistence/delivery.orm-entity.ts | 100 | 75 | 100 | 100 |
| adapters/out/persistence/product.mapper.ts | 100 | 100 | 100 | 100 |
| adapters/out/persistence/product.orm-entity.ts | 100 | 75 | 100 | 100 |
| adapters/out/persistence/transaction.mapper.ts | 100 | 100 | 100 | 100 |
| adapters/out/persistence/transaction.orm-entity.ts | 100 | 75 | 100 | 100 |
| adapters/out/wompi/wompi-merchants.service.ts | 100 | 78.94 | 100 | 100 |
| adapters/out/wompi/wompi-tokenization.service.ts | 100 | 78.94 | 100 | 100 |
| adapters/out/wompi/wompi-transactions.service.ts | 100 | 78.94 | 100 | 100 |
| adapters/out/wompi/wompi.module.ts | 100 | 100 | 100 | 100 |
| application/create-transaction.use-case.ts | 85.52 | 71.69 | 100 | 85.33 |
| application/process-payment.use-case.ts | 92.2 | 80.88 | 100 | 92.1 |
| domain/customer.ts | 100 | 100 | 100 | 100 |
| domain/delivery.ts | 90.32 | 83.33 | 100 | 90.32 |
| domain/ports.ts | 100 | 100 | 100 | 100 |
| domain/product.ts | 80.64 | 71.42 | 87.5 | 80.64 |
| domain/transaction.ts | 100 | 100 | 100 | 100 |

> **Note:** Tests require `NODE_OPTIONS=--experimental-vm-modules` on Node v26 due to ESM/CJS interop with Jest. This is a pre-existing environment characteristic, not introduced by recent changes.

---

## 2. File Tree

```
src/
├── app.controller.ts
├── app.module.ts
├── app.service.ts
├── main.ts
├── config/
│   ├── database.config.ts
│   ├── security.config.ts
│   └── swagger.config.ts
├── migrations/
│   └── 1700000000000-InitialSchema.ts
└── modules/payments/
    ├── payments.module.ts
    ├── domain/
    │   ├── customer.ts
    │   ├── delivery.ts
    │   ├── ports.ts
    │   ├── product.ts
    │   └── transaction.ts
    ├── application/
    │   ├── create-transaction.use-case.ts
    │   └── process-payment.use-case.ts
    └── adapters/
        ├── in/                          # presentation layer
        │   ├── products.controller.ts
        │   ├── transactions.controller.ts
        │   └── http/dto/
        │       ├── create-product.dto.ts   (orphan — see below)
        │       ├── create-transaction.dto.ts
        │       ├── pagination.dto.ts
        │       └── process-payment.dto.ts
        └── out/                         # infrastructure layer
            ├── persistence/
            │   ├── api-idempotency.orm-entity.ts
            │   ├── api-idempotency.repository.ts
            │   ├── customer.mapper.ts
            │   ├── customer.orm-entity.ts
            │   ├── customer.repository.ts
            │   ├── delivery.mapper.ts
            │   ├── delivery.orm-entity.ts
            │   ├── delivery.repository.ts
            │   ├── product.mapper.ts
            │   ├── product.orm-entity.ts
            │   ├── product.repository.ts
            │   ├── seed.service.ts
            │   ├── transaction.mapper.ts
            │   ├── transaction.orm-entity.ts
            │   └── transaction.repository.ts
            └── wompi/
                ├── wompi.module.ts
                ├── wompi-merchants.service.ts
                ├── wompi-tokenization.service.ts
                └── wompi-transactions.service.ts
```

> **Directory naming:** The codebase uses `adapters/in` (presentation) and `adapters/out` (infrastructure) rather than literal `infrastructure/` and `presentation/` directories.

---

## 3. Orphan Files

| File | Lines | Reason |
|------|-------|--------|
| `src/modules/payments/adapters/in/http/dto/create-product.dto.ts` | 16 | Declares `CreateProductDto` but is **not imported by any file**. Comment in file states: "Placeholder DTO: products are seeded, not created via an HTTP endpoint. Kept for future use when a creation endpoint is added." |

`main.ts` is the application entry point and is not imported by other modules — this is expected, not an orphan.

All other source files are imported by at least one other module.

---

## 4. Duplicate Logic

| Pattern | Location | Status |
|---------|----------|--------|
| Idempotency handling (findByKey → createProcessing → complete) | `transactions.controller.ts` `createTransaction()` (lines 67–106) and `processPayment()` (lines 171–209) | ⚠️ **Nearly identical blocks duplicated** across the two POST handlers |
| Money/Stock regex | None found | ✅ No duplicates |
| Card brand logic | None found | ✅ Not present in API (frontend concern) |
| Fee calculation | None found | ✅ Not present in API (frontend concern) |

---

## 5. SRP Violations

| File | Lines | Concern |
|------|-------|---------|
| `src/modules/payments/adapters/in/transactions.controller.ts` | 315 | Controller handles four HTTP endpoints AND inline idempotency infrastructure logic (find/create/complete processing records). The idempotency flow is duplicated between `createTransaction` and `processPayment`. Should delegate idempotency to a dedicated service/decorator. |
| `src/modules/payments/application/create-transaction.use-case.ts` | 192 | Use case orchestrates product lookup, stock validation, transaction creation, and Wompi payment initiation — multiple responsibilities in one execute flow. |
| `src/modules/payments/application/process-payment.use-case.ts` | 181 | Use case orchestrates transaction retrieval + Wompi payment processing — two concerns combined. |

All other files are under 120 lines and appear to follow SRP.

---

## 6. Observations

- **Hexagonal architecture:** Domain (`domain/`), application (`application/`), and infrastructure (`adapters/out/`) layers are clearly separated with ports as boundaries (`domain/ports.ts`).
- **Config extraction:** `main.ts` (26 lines) and `app.module.ts` (32 lines) are lean — configs extracted to `src/config/` (database, security, swagger).
- **No TypeORM `synchronize: true`:** Confirmed `synchronize: false` with `migrationsRun: true` in `database.config.ts`.
- **SeedService:** Runs via `PaymentsModule` providers, triggered on bootstrap.
- **No `wompi` folder restriction violations:** The `wompi` folder exists under `adapters/out/wompi/` which is allowed (lowercase wompi folder in api is permitted per project constraints).
- **No PAN/CVV storage:** No evidence of PAN or CVV in logs, database entities, or env config.
- **Test environment caveat:** 25 test suites require `NODE_OPTIONS=--experimental-vm-modules` to run under Node v26 due to Jest ESM interop. This is pre-existing and unrelated to code changes.

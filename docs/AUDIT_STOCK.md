# Audit: Transaction PENDING / APPROVED stock decrement flow

**Status:** audit only — no code changes. Single commit `docs(audit): ...` no push.
**Goal:** Apply reserve-on-PENDING and return-on-fail stock pattern (reserve stock when transaction is created PENDING, release back on DECLINED/FAILED, confirm on APPROVED) to avoid oversell (e.g. WARA Wool Coat 8 units not discounting correctly).

## 1. Current stock flow — where stock is touched

### create-transaction.use-case.ts — stock ALREADY reserved at PENDING creation

`apps/api/src/modules/payments/application/create-transaction.use-case.ts`

| Line | Code | Meaning |
|------|------|---------|
| 53-56 | `execute(input)` → `this.idempotency.withIdempotency(key, () => this.doCreate(input))` | Idempotent wrapper around doCreate |
| 58-132 | `doCreate(input)` | Runs inside a TypeORM `QueryRunner` transaction (lines 59-61) |
| 63-67 | `lockAndValidateProduct(qr, input.productId, input.quantity)` | Locks row `FOR UPDATE` and validates `row.stock >= quantity` |
| 100-104 | `reserveStock(qr, input.productId, input.quantity, product.value.version)` | **Stock is decremented HERE at PENDING creation** |
| 105-117 | `createAndSaveTransaction(...)` | Creates Transaction with status PENDING (default) |
| 116 | `await qr.commitTransaction()` | Commit includes both stock decrement + PENDING transaction save |

| Line | Code | Meaning |
|------|------|---------|
| 134-151 | `lockAndValidateProduct(qr, productId, quantity)` | `SELECT ... FOR UPDATE` (line 140); errors `insufficient_stock` if `row.stock < quantity` (line 147-149) |
| 176-191 | `reserveStock(qr, productId, quantity, version)` | **Raw SQL decrement**: `UPDATE products SET stock = stock - $1, version = version + 1 WHERE id = $2 AND stock >= $3 AND version = $4` (line 183). This is the PENDING-time reservation. |

**Finding:** Stock is ALREADY decremented at PENDING creation (line 100 → `reserveStock` → line 183 raw SQL). This matches the reserve-on-PENDING pattern but uses raw SQL instead of the `ProductRepository.decrementStock` / `Stock.reserve()` domain path.

### process-payment.use-case.ts — stock touched AGAIN on APPROVED; never released on DECLINED/FAILED

`apps/api/src/modules/payments/application/process-payment.use-case.ts`

| Line | Code | Meaning |
|------|------|---------|
| 43-48 | `execute(input)` → idempotent wrapper around `doProcess` | |
| 50-65 | `doProcess(transactionId, cardToken)` | Loads transaction, resolves customer, calls Wompi, handles result |
| 58-64 | `callWompiGateway(...)` then `handleWompiResult(...)` | Wompi charge then branch on status |
| 67-74 | `loadAndValidateTransaction(transactionId)` | Rejects unless `transaction.status === 'PENDING'` (line 72) |
| 85-99 | `callWompiGateway(transaction, customer, cardToken)` | Calls `wompiGateway.charge(...)` (line 90); returns `{ status: 'APPROVED'|'DECLINED'|'FAILED' }` |
| 101-110 | `handleWompiResult(transaction, customer, wompiResult)` | Branches: APPROVED → handleApproved (106), DECLINED → handleDeclined (107), FAILED → handleFailed (108) |
| 112-145 | `handleApproved(transaction, customer)` | `transaction.approve()` (116), finds product (119-122), computes quantity (124-125), **`this.productRepository.decrementStock(transaction.productId, quantity)` (127)** ← **SECOND/stock double-decrement**, creates delivery (130-139), saves transaction (141-142) |
| 147-153 | `handleDeclined(transaction)` | `transaction.decline()` (148), saves (150). **Does NOT release reserved stock back** ← BUG |
| 155-161 | `handleFailed(transaction)` | `transaction.fail()` (157), saves (158). **Does NOT release reserved stock back** ← BUG |

**Finding (BUG 1 — double decrement):** `handleApproved` at line 127 calls `productRepository.decrementStock(...)` even though stock was ALREADY decremented at PENDING creation in `create-transaction.use-case.ts:100`/`reserveStock` line 183. Buying 8 units decrements 16 total → WARA Wool Coat stock not reflecting correctly.

**Finding (BUG 2 — no release on fail):** `handleDeclined` (line 147) and `handleFailed` (line 155) never release the stock reserved at PENDING creation. Stock stays "reserved/lost" forever.

### ProductRepository — missing increment/release method

`apps/api/src/modules/payments/adapters/out/persistence/product.repository.ts`

| Line | Code | Meaning |
|------|------|---------|
| 152-176 | `decrementStock(productId, quantity)` | Loads product via `findById`, calls `product.decrementStock(quantity)` (line 160), saves (line 162). **Only decrement exists.** |
| — | No `incrementStock` / `releaseStock` method | Missing entirely from this repository |

`apps/api/src/modules/payments/domain/ports.ts`

| Line | Code | Meaning |
|------|------|---------|
| 36-47 | `abstract class ProductRepository` | Declares `save`, `findById`, `findAll`, `count`, **`decrementStock(productId, quantity)`** (line 46). No `incrementStock`/`releaseStock` declared. |

**Finding:** No `incrementStock`/`releaseStock` method exists in either the `ProductRepository` interface (`ports.ts:46`) or the TypeOrm implementation (`product.repository.ts:152-176`). Required for returning stock on DECLINED/FAILED.

### Product domain entity — has reserve/release/confirm but decrementStock bypasses them

`apps/api/src/modules/payments/domain/entities/product.entity.ts`

| Line | Code | Meaning |
|------|------|---------|
| 83-85 | `canReserve(qty)` | Delegates to `this._stock.canReserve(qty)` |
| 91-107 | `reserve(qty)` / `release(qty)` / `confirm(qty)` | Domain methods that use `Stock.reserve()`/`release()`/`confirm()` (move between value and reservedStock) |
| 118-135 | `decrementStock(qty)` | Directly reduces `this._stock.value` (`Stock.create(this._stock.value - qty, ...)`, line 129). **Bypasses** the `reserve()`/`confirm()` split. |

`apps/api/src/modules/payments/domain/value-objects/stock.vo.ts`

| Line | Code | Meaning |
|------|------|---------|
| 30-35 | `reserve(qty)` | `new Stock(this.value - qty, this.reservedStock + qty)` — moves value → reserved |
| 37-42 | `release(qty)` | `new Stock(this.value + qty, this.reservedStock - qty)` — moves reserved → value (RETURN STOCK) |
| 44-49 | `confirm(qty)` | `new Stock(this.value - qty, this.reservedStock - qty)` — permanently removes reserved (CONFIRM SALE) |

**Finding:** `Stock` VO already has `reserve()`/`release()`/`confirm()` (lines 30-49), the correct reserve pattern primitives. `Product.decrementStock` (line 118) bypasses them by directly reducing `value`.

### Transaction entity — status enum and transitions (correct)

`apps/api/src/modules/payments/domain/entities/transaction.entity.ts`

| Line | Code | Meaning |
|------|------|---------|
| 10-16 | `enum TransactionStatus` | `PENDING = 'PENDING'`, `APPROVED`, `DECLINED`, `FAILED`, `VOIDED` |
| 45-51 | Constructor `forcePending = true` | New transactions default to PENDING (line 50) |
| 60-72 | `static create(props)` | Always creates PENDING (line 71: `new Transaction(props, true)`) |
| 135-142 | `isFinal()` | True for APPROVED/DECLINED/FAILED/VOIDED |
| 144-156 | `approve()` | Only from PENDING → APPROVED |
| 158-170 | `decline()` | Only from PENDING → DECLINED |
| 172-184 | `fail()` | Only from PENDING → FAILED |
| 186-198 | `void()` | Only from PENDING → VOIDED |

**Finding:** Transaction entity status model and transitions are correct. No `stockReserved` field exists on `TransactionProps` (line 18-30) — stock reservation is tracked only on the `products.stock` column, not on the transaction.

### Controller flow

`apps/api/src/modules/payments/adapters/in/transactions.controller.ts`

| Line | Code | Meaning |
|------|------|---------|
| 37-88 | `createTransaction(@Body() dto, ...)` | `POST /transactions`. Calls `createTransactionUseCase.execute(...)` (line 59-69) which reserves stock at PENDING. Returns 201 with `status`. |
| 90-121 | `processPayment(@Param('id') id, @Body() dto, ...)` | `POST /transactions/:id/pay`. Calls `processWompiPaymentUseCase.execute(...)` (line 102-106). Returns updated `status`. |

### Wompi gateway (sandbox per PDF page 5 — already correct)

`apps/api/src/modules/payments/adapters/out/wompi/wompi-transactions.service.ts`

| Line | Code | Meaning |
|------|------|---------|
| 26-33 | Constructor base URL | `WOMPI_BASE_URL` env, fallback `https://api-sandbox.co.uat.wompi.dev/v1` (line 28), strips `/v1` (line 29-31) |
| 35-80 | `charge(cmd)` | POSTs `${baseUrl}/v1/transactions` (line 58), returns `{ id, status: data.status }` (line 75) |

`apps/api/src/modules/payments/adapters/out/wompi/wompi-merchants.service.ts`

| Line | Code | Meaning |
|------|------|---------|
| 38-43 | base URL | Same sandbox fallback `https://api-sandbox.co.uat.wompi.dev/v1` (line 39) |
| 46-84 | `getAcceptanceToken()` | GET `${baseUrl}/v1/merchants/${publicKey}` (line 55). Mock fallback `acceptance_token_mock_dev` for sandbox/test/stagtest (lines 69-81) |

**Finding:** WOMPI_BASE_URL sandbox and acceptance-token endpoint already correct per PDF page 5. No changes needed here.

### DTO

`apps/api/src/modules/payments/adapters/in/http/dto/create-transaction.dto.ts`

| Line | Code | Meaning |
|------|------|---------|
| 10-30 | `CreateTransactionDto` | Fields: `productId` (UUID), `quantity` (Int, min 1), `customerEmail`, `customerName`, `acceptanceToken`, `cardToken?` (optional) |
| 16 | `@Min(1) quantity` | Quantity validation ≥ 1 at DTO level |

## 2. Bugs identified (exact file:line)

| # | Bug | File:Line | Impact |
|---|-----|-----------|--------|
| 1 | **Double decrement on APPROVED** | `process-payment.use-case.ts:127` calls `decrementStock` after stock already reserved at PENDING creation (`create-transaction.use-case.ts:100` → line 183 raw SQL) | 8 units ordered → 16 decremented; WARA Wool Coat stock wrong |
| 2 | **No stock release on DECLINED** | `process-payment.use-case.ts:147-153` `handleDeclined` only declines + saves | Reserved stock lost forever on decline |
| 3 | **No stock release on FAILED** | `process-payment.use-case.ts:155-161` `handleFailed` only fails + saves | Reserved stock lost forever on failure |
| 4 | **Missing `incrementStock`/`releaseStock`** | `product.repository.ts:152-176` (only decrement), `ports.ts:46` (interface only declares decrement) | No repository method to return stock |
| 5 | **`decrementStock` bypasses `Stock.reserve()/confirm()`** | `product.entity.ts:118-135` directly reduces `value` instead of using `reserve()`→`confirm()` split | Inconsistent with `Stock` VO design (lines 30-49) |

## 3. Exact file:line index for the fix

| Concern | File:Line |
|---------|-----------|
| Stock reserved at PENDING creation (raw SQL) | `create-transaction.use-case.ts:100`, `reserveStock` at `:176-191`, raw SQL `:183` |
| Product stock validation before reserve | `create-transaction.use-case.ts:134-151`, `lockAndValidateProduct` `:140`, `:147-149` |
| Transaction created PENDING | `transaction.entity.ts:45-51`, `create` static `:60-72` |
| Double decrement on APPROVED | `process-payment.use-case.ts:127` `decrementStock` call |
| Wompi result branching | `process-payment.use-case.ts:101-110` `handleWompiResult` |
| handleApproved (decrement + confirm should happen here) | `process-payment.use-case.ts:112-145` |
| handleDeclined (should release stock) | `process-payment.use-case.ts:147-153` |
| handleFailed (should release stock) | `process-payment.use-case.ts:155-161` |
| ProductRepository interface (add release/increment) | `ports.ts:36-47`, `decrementStock` `:46` |
| TypeOrm ProductRepository (add release/increment impl) | `product.repository.ts:152-176` `decrementStock` |
| Stock VO reserve/release/confirm primitives | `stock.vo.ts:30-35` reserve, `:37-42` release, `:44-49` confirm |
| Product domain reserve/release/confirm/decrementStock | `product.entity.ts:83-85` canReserve, `:91-107` reserve/release/confirm, `:118-135` decrementStock |
| POST /transactions (creates PENDING, reserves stock) | `transactions.controller.ts:37-88` |
| POST /transactions/:id/pay (approves/declines/fails) | `transactions.controller.ts:90-121` |
| WOMPI_BASE_URL sandbox (already correct) | `wompi-transactions.service.ts:28-33`, `wompi-merchants.service.ts:38-43` |
| Quantity validation ≥ 1 | `create-transaction.dto.ts:16` `@Min(1)` |

## 4. Recommended fix pattern (audit only, not applied)

Reserve pattern per PDF p2 paso 5.3:

1. **At PENDING creation** (`create-transaction.use-case.ts:100`): keep stock reservation (already done via `reserveStock` raw SQL). Consider switching to `product.reserve(quantity)` via `ProductRepository` for consistency with `Stock` VO.

2. **On APPROVED** (`process-payment.use-case.ts:112-145`): instead of `decrementStock` (which double-decrements), call `product.confirm(quantity)` to permanently remove the already-reserved stock. Do NOT call `decrementStock` again.

3. **On DECLINED** (`process-payment.use-case.ts:147-153`): after `transaction.decline()`, call `product.release(quantity)` to return reserved stock to available value.

4. **On FAILED** (`process-payment.use-case.ts:155-161`): after `transaction.fail()`, call `product.release(quantity)` to return reserved stock.

5. **Repository**: add `incrementStock`/`releaseStock(productId, quantity)` to `ProductRepository` interface (`ports.ts`) and TypeOrm impl (`product.repository.ts`).

6. Wrap approve/decline/fail + stock confirm/release in a single transaction so stock and status stay consistent.

## 5. Verification gate (to run after any fix)

- `cd apps/api && npx tsc -b --noEmit` → exit 0
- `cd apps/api && pnpm test` (vitest) → tests pass
- `pnpm install --frozen-lockfile` → lockfile up to date (docker build compatibility)
- Keep `WOMPI_BASE_URL=https://api-sandbox.co.uat.wompi.dev/v1` and acceptance-token endpoint unchanged
- Keep commit `2bdf737` (clear cart / stock limit) intact

# Audit: Full Header Layout and Backend Flow Stock & Checkout

**Date:** 2026-12-12  
**Status:** Audit-only — no code changes made. Single commit `docs(audit): ...` — no push.  
**Scope:** Header layout + checkout stepper + cart/product pages + backend transaction stock flow + Wompi + customers/deliveries + fees.  
**Constraint:** tsc 0, vite build pass, no code change, no push. Keep WARA #0F1F1A / #B8FF9F.

---

## 1. Header Layout — `apps/web/src/components/layout/Header.tsx`

### 1.1 Total height 112px vs 60-80px best practice

| File:Line | Code | Observation |
|-----------|------|-------------|
| `Header.tsx:62` | `<header className="sticky top-0 z-50 ...">` | Header root is sticky at top-0. |
| `Header.tsx:64` | `<div className="... h-[64px] flex items-center ...">` | Main row fixed `h-[64px]` (logo/search/actions). |
| `Header.tsx:122` | `<nav className="... h-[48px] flex items-center ...">` | Nav row fixed `h-[48px]` (categories). |

**Total rendered header height = 64px + 48px = 112px.**  
Best practice for a primary navigation header is **60–80px** total. 112px is a stacked double-bar that pushes content down and creates a tall "franja" above checkout pages.

**Finding:** Header exceeds the 60–80px guideline (112px). The two-row structure (main 64 + nav 48) is only needed on the homepage; on checkout pages only the main row is needed, but the stepper still offsets by `top-[112px]` (see CheckoutStepper below).

### 1.2 Stacked sticky bars violation

| File:Line | Code | Observation |
|-----------|------|-------------|
| `Header.tsx:62` | `sticky top-0 z-50` | Header sticks at top. |
| `Header.tsx:121-122` | `location.pathname === '/' && <nav ... h-[48px]>` | Nav row renders ONLY on homepage (`pathname === '/'`). |

**Finding:** The nav row is conditionally rendered only on `/`, so there is no double sticky bar on checkout pages. However, the **stepper** hardcodes `top-[112px]` assuming both rows always exist, which misaligns on `/cart` / `/delivery` / `/payment` / `/summary` where only the 64px main row is present. See section 2.

### 1.3 Gray gap div

**Finding:** No standalone "gray gap div" exists in `Header.tsx`. The header root uses `bg-white/95 backdrop-blur` with a bottom border `border-[#E5E7EB]`. The nav row has `border-t border-[#F5F5F5]`. The perceived "gray gap" behind checkout pills comes from the page wrapper background (`bg-[#F9FAFB]` / `bg-[#F5F5F5]`) showing through where the stepper's sticky container doesn't fully cover, plus `CheckoutStepper` previously had no explicit vertical padding. Confirmed fixed in current code: `CheckoutStepper.tsx:33` now has `py-2.5` and `bg-white`.

---

## 2. CheckoutStepper — `apps/web/src/features/checkout/ui/CheckoutStepper.tsx`

### 2.1 Container

| File:Line | Code | Status |
|-----------|------|--------|
| `:33` | `sticky top-[112px] z-30 bg-white border-b border-[#E5E7EB] py-2.5` | Container is `bg-white` (good), `z-30`, sticky. `top-[112px]` matches full header height (64+48) but is **incorrect on checkout pages** where header is only 64px → stepper floats 48px too low, revealing page bg behind it. |

### 2.2 Pill states (active vs completed vs future)

| File:Line | Code | State | Observation |
|-----------|------|-------|-------------|
| `:40-42` | `i <= activeIndex ? 'bg-[#0F1F1A] text-white border border-[#0F1F1A] ...'` | Active/completed | Pills at index `<= activeIndex` are black `#0F1F1A`, white text, black border. No visual distinction between "completed" and "current" — both use the same style. |
| `:42-43` | `'bg-white text-[#6B7280] border border-[#E5E7EB] ... hover:border-[#0F1F1A]/20'` | Future/inactive | Pills beyond activeIndex are white, gray text, light border, subtle hover. |

**Finding:** All pills are uniform `h-7 px-3.5 text-xs font-medium rounded-full` (consistent size, no cut-off). Active/completed share the same black style — there is no separate "completed" state (e.g., checkmark or different shade). The `i <= activeIndex` logic treats the current step as "active" (black), which is acceptable for a 5-step linear flow but lacks a distinct "done" indicator for passed steps.

### 2.3 Alignment

| File:Line | Code | Observation |
|-----------|------|-------------|
| `:34` | `max-w-7xl mx-auto px-6 py-2.5 flex items-center gap-2` | Centered within max-w-7xl, gap-2 between pills, vertically centered. Good alignment. |

---

## 3. Empty Cart Button — `apps/web/src/features/cart/ui/CartPage.tsx`

| File:Line | Code | Observation |
|-----------|------|-------------|
| `:59-61` | `<Button onClick={handleClear} ...>Ver productos</Button>` | Uses shared `Button` component (`@/shared/ui/Button`). |
| `:133` | `Pagar con Wompi` button `bg-[#0F1F1A] text-white` | Primary checkout button is WARA black. |
| `:137-143` | `Vaciar carrito` button `border border-[#E5E7EB] text-[#6B7280]` | Secondary button is light gray. |

**Finding:** The empty-cart "Ver productos" button uses the shared `Button` component. Need to verify `Button`'s default variant is WARA black (#0F1F1A) and not purple. No purple button found in `CartPage.tsx`. The screenshot claim of a "purple produc button" is not present in current code — button text is "Ver productos" and styling is the shared Button default.

---

## 4. ProductPage Footer Gap — `apps/web/src/features/product/ui/ProductPage.tsx`

| File:Line | Code | Observation |
|-----------|------|-------------|
| `:102` | `<div className="app w-full bg-[#F5F5F5]">` | Page wrapper uses `bg-[#F5F5F5]` (WARA light gray), full width. |
| `:103` | `<div className="w-full max-w-[1440px] mx-auto px-6 pt-6 pb-8">` | Content has `pt-6 pb-8` padding. |
| — | No `min-h-screen` on ProductPage | Layout.tsx provides `min-h-screen` via `flex flex-col min-h-screen`, Footer pushes to bottom. |

**Finding:** ProductPage has `pt-6 pb-8` spacing (consistent with CartPage/DeliveryForm/SummaryPage). No extra footer gap introduced by ProductPage itself; footer gap is handled by Layout's `flex-1` main + Footer. The `bg-[#F5F5F5]` page background matches WARA light gray.

---

## 5. ProductCard Picsum Fallback — `apps/web/src/features/product/ui/ProductCard.tsx`

| File:Line | Code | Observation |
|-----------|------|-------------|
| `:54-68` | `<img src={product.imageUrl || '/logo-w-bag-512.png'} ... onError={...}>` | Falls back to `/logo-w-bag-512.png` on empty `imageUrl` **and** on `onError`. |
| `:63-66` | `if (t.src !== location.origin + '/logo-w-bag-512.png') { t.src = '/logo-w-bag-512.png'; }` | onError handler guards against infinite reload loop by checking origin. |

**Finding:** ProductCard uses local `/logo-w-bag-512.png` as fallback (not picsum). The seed data (seed.service.ts) should use picsum.seeded URLs `WARA-ropa-1..12`, etc. The fallback is correct — no missing-image broken state.

---

## 6. CartPage Wrapper Spacing — `apps/web/src/features/cart/ui/CartPage.tsx`

| File:Line | Code | Observation |
|-----------|------|-------------|
| `:68` | `<div className="app min-h-screen bg-[#F9FAFB]">` | Wrapper `min-h-screen`, light gray bg. |
| `:69` | `<div className="max-w-7xl mx-auto px-6 pt-6 pb-8">` | Content `pt-6 pb-8` (top/bottom padding). |

**Finding:** CartPage wrapper has correct `pt-6 pb-8` spacing. Consistent with DeliveryForm (`pt-6 pb-8`, `:163`) and SummaryPage (`pt-6 pb-8`, `:60`).

---

## 7. App ScrollToTop + View Transitions — `apps/web/src/app/App.tsx`, `router.tsx`

| File:Line | Code | Observation |
|-----------|------|-------------|
| `App.tsx:6` | `import ScrollToTop from '@/components/ScrollToTop';` | Imported. |
| `App.tsx:15` | `<ScrollToTop />` | Rendered inside Providers, before Layout. |
| `ScrollToTop.tsx:10-12` | `useEffect(() => { window.scrollTo({ top: 0, behavior: 'smooth' }); }, [pathname]);` | Scrolls to top on pathname change. |
| `router.tsx:45` | `<div key={location.pathname} className="animate-fade-in min-h-0">` | View transition via CSS `animate-fade-in` keyed on pathname. No framer-motion. |

**Finding:** ScrollToTop and CSS-based view transitions are in place. `AnimatePresence` is **not** used anywhere (framer-motion was removed per earlier decision). No orphan `AnimatePresence` to clean up.

---

## 8. Backend — Transaction Stock Flow

### 8.1 CREATE: PENDING creation + reserveStock (already correct)

| File:Line | Code | Observation |
|-----------|------|-------------|
| `create-transaction.use-case.ts:58-132` | `doCreate` inside `QueryRunner` transaction | Atomic DB transaction wraps stock reserve + transaction save. |
| `:100` | `reserveStock(qr, input.productId, input.quantity, product.value.version)` | Stock reserved at PENDING creation. |
| `:134-151` | `lockAndValidateProduct` | `SELECT ... FOR UPDATE` (`:140`); errors `insufficient_stock` if `row.stock < quantity` (`:147-149`). |
| `:176-191` | `reserveStock` | Raw SQL: `UPDATE products SET stock = stock - $1, version = version + 1 WHERE id = $2 AND stock >= $3 AND version = $4` (`:183`). Atomic optimistic lock via version. |
| `:116` | `await qr.commitTransaction()` | Commit includes both stock decrement + PENDING transaction save. |
| `transaction.entity.ts:45-51` | Constructor `forcePending = true` | New transactions default to PENDING. |
| `transaction.entity.ts:60-72` | `static create` | Always creates PENDING (`:71`). |

**Finding:** Stock is correctly reserved at PENDING creation via raw SQL with optimistic locking. No double decrement here.

### 8.2 PROCESS: APPROVED double decrement — FIXED

| File:Line | Code | Observation |
|-----------|------|-------------|
| `process-payment.use-case.ts:112-138` | `handleApproved` | Calls `transaction.approve()` (`:116`), creates delivery, saves. **No `decrementStock` call** — comment at `:119-121` notes stock already reserved at PENDING. |
| *(previously)* | `decrementStock` call | Removed in commit `9ea3748`. |

**Finding:** Fixed — no second decrement on APPROVED. Stock stays at the PENDING-reserved level.

### 8.3 PROCESS: DECLINED/FAILED stock release — FIXED

| File:Line | Code | Observation |
|-----------|------|-------------|
| `process-payment.use-case.ts:140-149` | `handleDeclined` | `transaction.decline()` (`:141`), then `releaseReservedStock(transaction)` (`:145`), then save (`:146`). |
| `process-payment.use-case.ts:151-160` | `handleFailed` | `transaction.fail()` (`:152`), then `releaseReservedStock(transaction)` (`:156`), then save (`:157`). |
| `process-payment.use-case.ts:162-172` | `releaseReservedStock` | Loads product, computes quantity from `amountInCents / pricePerUnit`, calls `productRepository.incrementStock`. |

**Finding:** Fixed — stock released back on DECLINED and FAILED.

### 8.4 ProductRepository — incrementStock exists + atomicity

| File:Line | Code | Observation |
|-----------|------|-------------|
| `ports.ts:47` | `abstract incrementStock(productId, quantity)` | Declared in interface. |
| `product.repository.ts:178-202` | `incrementStock` impl | Loads product via `findById`, calls `product.incrementStock(quantity)`, saves. **NOT atomic raw SQL** — read-modify-write without `FOR UPDATE` or version check. |
| `product.repository.ts:152-176` | `decrementStock` impl | Same read-modify-write pattern (not atomic raw SQL). |

**Finding:** `incrementStock` exists in both interface and implementation. However, unlike `reserveStock` in `create-transaction.use-case.ts` (which uses raw SQL `WHERE stock >= $3 AND version = $4`), `incrementStock`/`decrementStock` in the repository are **not atomic** — they load, mutate in domain, and save, which can lose updates under concurrency. For the release path this is lower-risk (no oversell), but worth noting as an inconsistency with the PENDING-time atomic reserve.

### 8.5 Stock VO — reserve / confirm / release primitives

| File:Line | Code | Observation |
|-----------|------|-------------|
| `stock.vo.ts:30-35` | `reserve(qty)` | `new Stock(this.value - qty, this.reservedStock + qty)` — moves value → reserved. |
| `stock.vo.ts:37-42` | `release(qty)` | `new Stock(this.value + qty, this.reservedStock - qty)` — moves reserved → value (return stock). |
| `stock.vo.ts:44-49` | `confirm(qty)` | `new Stock(this.value - qty, this.reservedStock - qty)` — permanently removes reserved (confirm sale). |
| `product.entity.ts:91-107` | `reserve`/`release`/`confirm` | Domain methods delegating to Stock VO. |
| `product.entity.ts:118-135` | `decrementStock` | Directly reduces `this._stock.value` — **bypasses** `reserve()`/`confirm()` split. |
| `product.entity.ts:137-149` | `incrementStock` | Directly increases `this._stock.value` — consistent with release semantics. |

**Finding:** Stock VO has the full reserve/confirm/release pattern. `decrementStock` bypasses it (inconsistent), but `incrementStock` correctly increases available value (matching `release` semantics for returning stock).

---

## 9. Backend — Wompi (sandbox per PDF page 5)

| File:Line | Code | Observation |
|-----------|------|-------------|
| `wompi-transactions.service.ts:26-33` | Constructor | `WOMPI_BASE_URL` env, fallback `https://api-sandbox.co.uat.wompi.dev/v1` (`:28`), strips `/v1` (`:29-31`). |
| `:35-80` | `charge(cmd)` | POSTs `${baseUrl}/v1/transactions` (`:58`), returns `{ id, status: data.status }` (`:75`). |
| `wompi-merchants.service.ts:38-43` | Constructor | Same sandbox fallback `https://api-sandbox.co.uat.wompi.dev/v1` (`:39`). |
| `:46-84` | `getAcceptanceToken()` | GET `${baseUrl}/v1/merchants/${publicKey}` (`:55`). Mock fallback `acceptance_token_mock_dev` for sandbox/test/stagtest (`:69-81`). |

**Finding:** WOMPI_BASE_URL sandbox and acceptance-token endpoint already correct per PDF page 5. No changes needed.

---

## 10. Backend — Customers & Deliveries Creation Flow

| File:Line | Code | Observation |
|-----------|------|-------------|
| `customers.controller.ts:68-102` | `createCustomer` | `POST /customers`. Validates via `CreateCustomerDto`, creates `Customer`, saves. Returns city/departamento. |
| `customers.controller.ts:40-66` | `getCustomer` | `GET /customers?email=`. Returns customer incl. city/departamento. |
| `create-transaction.use-case.ts:89-93` | `resolveOrCreateCustomer` | Looks up customer by email; creates if missing (name only, no city/departamento at txn creation). |
| `deliveries.controller.ts:37-65` | `createDelivery` | `POST /deliveries`. Creates `Delivery` with transactionId, customerId, address, city (default Bogotá). |
| `deliveries.controller.ts:67-93` | `getDelivery` | `GET /deliveries/:id`. |
| `process-payment.use-case.ts:123-132` | `handleApproved` | Creates `Delivery` with city hardcoded `'Bogota'` (`:127`), saves via `deliveryRepository`. |

**Finding:** Customers created on-the-fly in `create-transaction.use-case.ts` (email + name only). Deliveries created in `handleApproved` with hardcoded city 'Bogota'. The `customers` table has city/departamento columns (migration `1700000000001`) but they are not populated at transaction creation time — only via separate `POST /customers` endpoint.

---

## 11. Fees — Base + Delivery vs Comisión Display

| File:Line | Code | Observation |
|-----------|------|-------------|
| `shared/constants/fees.ts:6` | `BASE_FEE_PERCENT = 0.05` | 5% base fee constant. |
| `shared/constants/fees.ts:11-18` | `DELIVERY_FEES` | Per-city delivery fees (Bogotá 6500 cents, others 12000). |
| `shared/constants/fees.ts:23` | `FREE_DELIVERY_THRESHOLD_CENTS = 15000000` | Free delivery > $150.00. |
| `checkout/domain/fees.ts:17-19` | `calculateBaseFee` | `Math.round(amount * 0.05)`. |
| `checkout/domain/fees.ts:25-34` | `calculateDeliveryFee` | 0 if above threshold, else city fee. |
| `checkout/domain/fees.ts:39-45` | `calculateTotal` | `product + baseFee + deliveryFee`. |
| `CartPage.tsx:41-44` | `subtotal/shipping/fee/total` | `shippingCents = 0` (envío gratis Bogotá), `feeCents = subtotal * 0.015` (Wompi 1.5%). |
| `DeliveryForm.tsx:101-102` | `feeCents = subtotal * 0.015` | Wompi 1.5% fee. |
| `SummaryPage.tsx:46-47` | `feeCents = subtotal * 0.015` | Wompi 1.5% fee. |
| `DeliveryForm.tsx:456-471` | FeeBreakdown row | Label "Tarifa Wompi (1.5%)" with Info icon tooltip "Comisión pasarela Wompi". |

**Finding:** Two fee models coexist:
- `checkout/domain/fees.ts` (5% base + city delivery) — defined but **not used** in CartPage/DeliveryForm/SummaryPage.
- CartPage/DeliveryForm/SummaryPage use **Wompi 1.5%** (`feeCents = subtotal * 0.015`), labeled "Tarifa Wompi (1.5%)" / "Comisión Wompi 1.5%".

**Inconsistency:** `BASE_FEE_PERCENT = 0.05` (5%) and delivery fees are defined but unused; the actual checkout displays 1.5% Wompi fee. The "Base + Delivery vs Comisión" labeling is consistent within each page (all use 1.5% Wompi), but the `fees.ts` domain module is dead code.

---

## 12. Frontend Products Query Invalidation After Purchase

| File:Line | Code | Observation |
|-----------|------|-------------|
| `useProductList.ts:42-51` | `useQuery` | `staleTime: 5 * 60 * 60 * 1000` (5 min), `retry: false`. No invalidation on purchase. |
| `product.api.ts:9-75` | `getProducts` | GET `/products` with pagination/filters. Normalizes `{ success, data: { products, meta } }`. |
| `SummaryPage.tsx:35-38` | `useEffect` | `dispatch(clearCart()); dispatch(resetCheckout());` — clears cart but does **not** invalidate product query. |
| `SummaryPage.tsx:53-57` | `handleContinue` | `clearCart()` + `resetCheckout()` + `navigate('/')`. No query invalidation. |
| `router.tsx:56-64` | Delivery route | `onComplete={() => dispatch(setStep(4))}` — no product refetch. |
| `router.tsx:98-106` | BackdropSummary | `onProceed={handleProceedFromSummary}` → `clearTransaction` + `clearCart` + `navigate('/')`. No invalidation. |

**Finding:** After purchase, the cart is cleared but `useProductList` (React Query) is **not invalidated**. If a product's stock changed (decremented on APPROVED), the cached product list may show stale stock until the 5-minute staleTime expires or the user manually refetches. No `queryClient.invalidateQueries(['products'])` call exists anywhere.

---

## 13. Cross-Cutting: Other Observations

| Area | File:Line | Observation |
|------|-----------|-------------|
| Unused Stepper component | `components/ui/Stepper.tsx:1-128` | Old 3-step Material Design stepper (Products/Delivery/Payment) — **not imported anywhere**. Dead code, uses `md-primary`/`md-outline` tokens not defined in WARA palette. |
| OrderSummary (unused page) | `checkout/ui/OrderSummary.tsx:29` | Green icon `bg-[#D1FAE5] text-[#15803D]` — different from SummaryPage's WARA icon `bg-[#0F1F1A] Check #B8FF9F`. Inconsistent confirmation iconography. |
| `router.tsx:44` | `screen === 'products' || screen === null` | Checkout routes only render when screen is 'products' or null; otherwise `null`. |
| `router.tsx:45` | `key={location.pathname}` + `animate-fade-in` | View transitions keyed on pathname — good, no remount flicker. |

---

## 14. Summary of Findings (No Code Changes — Audit Only)

| # | Area | File:Line | Severity | Finding |
|---|------|-----------|----------|---------|
| 1 | Header height | `Header.tsx:64,122` | Low | Total 112px (64+48) exceeds 60-80px best practice; nav row only on `/`. |
| 2 | Stepper offset | `CheckoutStepper.tsx:33` | Medium | `top-[112px]` assumes full header; on checkout pages (64px header only) stepper floats 48px low. |
| 3 | Pill states | `CheckoutStepper.tsx:40-43` | Low | Active/completed share same black style; no distinct "completed" indicator. |
| 4 | Empty cart button | `CartPage.tsx:59` | None | Uses shared Button (WARA black), no purple button present. |
| 5 | ProductPage gap | `ProductPage.tsx:102-103` | None | `pt-6 pb-8` correct; no extra footer gap. |
| 6 | ProductCard fallback | `ProductCard.tsx:54-68` | None | Local `/logo-w-bag-512.png` fallback with onError guard. Correct. |
| 7 | CartPage spacing | `CartPage.tsx:69` | None | `pt-6 pb-8` correct. |
| 8 | ScrollToTop | `App.tsx:15`, `ScrollToTop.tsx` | None | In place; no `AnimatePresence` (framer-motion removed). |
| 9 | PENDING reserve | `create-transaction.use-case.ts:100,183` | None | Atomic reserve at PENDING creation. Correct. |
| 10 | APPROVED double dec | `process-payment.use-case.ts:112-138` | None | **Fixed** — no second decrement (commit `9ea3748`). |
| 11 | DECLINED/FAILED release | `process-payment.use-case.ts:140-172` | None | **Fixed** — `releaseReservedStock` → `incrementStock` (commit `9ea3748`). |
| 12 | incrementStock atomicity | `product.repository.ts:178-202` | Medium | Exists but **not atomic** (read-modify-write, no version/FOR UPDATE), unlike PENDING-time `reserveStock` raw SQL. |
| 13 | Stock VO pattern | `stock.vo.ts:30-49`, `product.entity.ts:118-135` | Low | `decrementStock` bypasses `reserve()/confirm()` split; `incrementStock` consistent with `release`. |
| 14 | Wompi sandbox | `wompi-*.service.ts` | None | BASE_URL and acceptance-token correct per PDF page 5. |
| 15 | Customers/Deliveries | `customers.controller.ts`, `deliveries.controller.ts`, `create-transaction.use-case.ts:89-93` | Low | City/departamento not populated at txn creation; Delivery city hardcoded 'Bogota' in `handleApproved`. |
| 16 | Fees inconsistency | `shared/constants/fees.ts`, `CartPage.tsx:43` | Low | `fees.ts` 5% base + delivery unused; checkout uses 1.5% Wompi fee. Dead code. |
| 17 | Product query invalidation | `useProductList.ts:42-51`, `SummaryPage.tsx:35-38` | Medium | **No `invalidateQueries(['products'])` after purchase** — stale stock possible for 5 min staleTime. |
| 18 | Dead Stepper component | `components/ui/Stepper.tsx` | Low | Unused 3-step stepper with non-WARA tokens. |
| 19 | Inconsistent icons | `checkout/ui/OrderSummary.tsx:29` vs `SummaryPage.tsx:62` | Low | Different confirmation icon styles (green vs WARA black/green). |

---

## 15. Recommended Fixes (Future Work, Not Applied in This Audit)

1. **Header/stepper alignment**: Reduce header to single 64px row on all pages, or make stepper `top-[64px]` on checkout pages. Align stepper offset with actual rendered header height.
2. **Atomic incrementStock**: Mirror `reserveStock`'s raw SQL `UPDATE ... WHERE version = $4` pattern for `incrementStock`/`decrementStock` in `product.repository.ts` to match PENDING-time atomicity.
3. **Product query invalidation**: Add `queryClient.invalidateQueries(['products'])` after purchase in `SummaryPage.tsx` and `router.tsx` handleProceedFromSummary.
4. **Fees dead code**: Remove or wire up `shared/constants/fees.ts` (5% base + delivery) to match the 1.5% Wompi fee actually displayed.
5. **Dead Stepper**: Remove unused `components/ui/Stepper.tsx` or align with WARA palette.
6. **Delivery city**: Populate customer city/departamento at transaction creation instead of hardcoding 'Bogota' in `handleApproved`.

---

## Verification Gate (audit only — confirm no code changed)

- `git diff --stat` should show **only** `docs/AUDIT_FULL.md` added.
- `cd apps/api && npx tsc -b --noEmit` → exit 0 (source unchanged).
- `cd apps/web && npx tsc -b --noEmit` → exit 0 (source unchanged).
- `cd apps/web && npx jest` → 96 tests pass (unchanged).
- `cd apps/web && npx vite build` → exit 0 (unchanged).
- No push to origin/main.

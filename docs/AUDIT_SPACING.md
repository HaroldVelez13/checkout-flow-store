# Audit: spacing gaps, scroll transitions, stock badge

**Status:** audit only — no code changes. Single commit `docs(audit): ...` no push.
**Brand colors preserved:** #0F1F1A, #B8FF9F. Commits 019c882 (hide filters outside homepage) and 2bdf737 (clear cart / stock limit) kept intact.

## 1. Header sticky height (source of `top-[112px]` in stepper)

`apps/web/src/components/layout/Header.tsx`

| Line | Element | Class | Height | Notes |
|------|---------|-------|--------|-------|
| 62 | `<header>` | `sticky top-0 z-50 ... border-b` | — | Sticky header shell |
| 64 | Row main (logo + search + cart) | `max-w-[1200px] mx-auto px-6 h-[64px] ...` | **64px** | Main nav row |
| 122 | Row nav (category links NUEVOS/ROPA/ACCESORIOS/HOGAR/OFERTAS) | `max-w-[1200px] mx-auto px-6 h-[48px] ... border-t` | **48px** | Category row, renders only when `pathname === '/'` (line 121) |

**Total sticky header height = 112px (64 + 48).** CheckoutStepper `top-[112px]` matches this exactly (see section 2).

## 2. CheckoutStepper gap

`apps/web/src/features/checkout/ui/CheckoutStepper.tsx`

| Line | Element | Class | Issue |
|------|---------|-------|-------|
| 32 | Stepper wrapper | `sticky top-[112px] z-40 bg-white border-b border-[#E5E7EB]` | `top-[112px]` equals header height → correct, no overlap |
| 33 | Inner row | `max-w-7xl mx-auto px-6 py-2 flex items-center gap-2` | `py-2` compact, OK |
| 40 | Active pill | `bg-[#0F1F1A] text-white h-7 px-3 text-xs font-medium rounded-full` | WARA dark pill, compact h-7 |
| 41 | Inactive pill | `text-gray-400 text-xs` | Compact |

**Finding:** stepper itself is compact. Any visible gap above it comes from the header (112px total) being sticky at top-0 while stepper sticks at top-[112px]. No extra vertical spacer between header and stepper.

## 3. CartPage outer wrapper spacing

`apps/web/src/features/cart/ui/CartPage.tsx`

| Line | Element | Class | Issue |
|------|---------|-------|-------|
| 68 | Page root | `app min-h-screen bg-[#F9FAFB]` | OK |
| 69 | Content wrapper | `max-w-7xl mx-auto px-6 pt-6 pb-12` | `pt-6` top, `pb-12` bottom |
| 70 | Page title | `text-2xl font-bold text-[#0F1F1A] mb-6` | `mb-6` |

**Finding:** no extra `pt-20`/`mt-12`. Gap visible in screenshot 405d03.png is likely the 112px sticky header + stepper occupying the top, leaving content starting below stepper. Footer gap (c28a28.png HOGAR) comes from page root `min-h-screen` with `bg-[#F9FAFB]` and no explicit footer push; footer sits at bottom of viewport via Layout flex-col (see section 8).

## 4. DeliveryPage / DeliveryForm outer wrapper spacing

`apps/web/src/features/checkout/ui/DeliveryForm.tsx` (mounted at `/delivery` via `router.tsx` line 59-64)

| Line | Element | Class | Issue |
|------|---------|-------|-------|
| 162 | Page root | `min-h-screen bg-[#FAFAFA]` | OK |
| 163 | Content wrapper | `max-w-7xl mx-auto px-6 pt-6 pb-12 grid ... gap-6 lg:gap-12` | `pt-6` top |
| 402 | Right summary card | `order-1 lg:order-2 lg:sticky lg:top-24 h-fit bg-[#F8F9F8] rounded-2xl border ... p-6` | `lg:top-24` → sticky summary starts 24px below stepper (stepper top is 112px), consistent |

**Finding:** DeliveryForm uses `pt-6`, no large `pt-12`/`mt-8` extra gap. Top gap in 5c0884.png is header (112px) + stepper.

## 5. SummaryPage icon cut off behind sticky header

`apps/web/src/features/checkout/pages/SummaryPage.tsx`

| Line | Element | Class | Issue |
|------|---------|-------|-------|
| 60 | Page container | `max-w-[600px] mx-auto px-6 pt-8 pb-12 text-center scroll-mt-[112px]` | `scroll-mt-[112px]` present — good for anchor scroll |
| 62 | Confirmation icon | `w-16 h-16 rounded-full bg-[#0F1F1A] flex items-center justify-center shadow-[0_8px_24px_rgba(15,31,26,0.15)] border border-white/10 mx-auto mb-4` | Icon centered, `mb-4` |
| 66-68 | Title | `text-2xl font-bold tracking-tight text-[#0F1F1A] mb-2` → "Pedido confirmado" | — |

**Finding:** `scroll-mt-[112px]` exists so the page is not cut off when scrolled to. Icon uses `mt`-free centering (`mx-auto mb-4`), no negative margin. No `mt-4` on icon — if cut off in 7604d2.png it is because the container starts at page top behind sticky header/stepper and `scroll-mt-[112px]` only helps programmatic scroll, not initial paint.

## 6. ProductPage wrapper and grid (footer gap c28a28.png)

`apps/web/src/features/product/ui/ProductPage.tsx`

| Line | Element | Class | Issue |
|------|---------|-------|-------|
| 102 | Page root | `app w-full min-h-screen bg-[#F5F5F5]` | `min-h-screen` |
| 103 | Content wrapper | `w-full max-w-[1440px] mx-auto px-6 pt-6` | **`pt-6` only, no `pb-12` bottom padding** |

`apps/web/src/features/product/components/ProductGrid.tsx`

| Line | Element | Class | Issue |
|------|---------|-------|-------|
| 30 | Grid | `grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 justify-items-center w-full` | `gap-6` between cards |

`apps/web/src/features/product/ui/ProductPage.tsx`

| Line | Element | Class |
|------|---------|-------|
| 137 | Pagination | rendered inside wrapper after grid |

**Finding:** ProductPage wrapper lacks `pb-12` bottom padding (unlike CartPage/DeliveryForm/SummaryPage), so cards may run close to footer → footer gap in c28a28.png HOGAR.

## 7. ProductCard stock badge (EN STOCK white pill)

`apps/web/src/features/product/ui/ProductCard.tsx`

| Line | Element | Class | Issue |
|------|---------|-------|-------|
| 69-77 | Stock badge span | `absolute top-3 left-3 bg-white/90 backdrop-blur-md text-[#0F1F1A] text-xs font-medium tracking-wide px-2.5 py-1 rounded-full` (in stock) / `bg-[#F87171]/90 ... text-white` (out of stock) | **In-stock badge is white/light `bg-white/90` with dark text** — screenshot d63f66.png shows white badge needs green |
| 76 | Badge text | `` `EN STOCK ${product.stock}` `` / `` `AGOTADO` `` | Count shown |

**Finding:** In-stock badge uses `bg-white/90` (near-white) with `#0F1F1A` text. Requested: green badge (e.g. `bg-[#B8FF9F] text-[#0F1F1A]` or `bg-green-500 text-white`).

## 8. Layout / shell (no scrollToTop, no view transitions)

`apps/web/src/app/App.tsx`
| Line | Content |
|------|---------|
| 7-18 | `Providers > Layout > AppRouter`, no scroll restoration |

`apps/web/src/main.tsx`
| Line | Content |
|------|---------|
| 7-12 | `StrictMode > BrowserRouter > App`, no `useLocation`-based scrollToTop |

`apps/web/src/app/Layout.tsx`
| Line | Content |
|------|---------|
| 16-19 | `<div className="flex flex-col min-h-screen"><Header /><main className="flex-1 pt-0">{children}</main><Footer /></div>` |

`apps/web/src/app/router.tsx`
| Line | Content |
|------|---------|
| 21-27 | `CheckoutPage` wraps `<CheckoutStepper /><main className="flex-1">{children}</main>` |
| 86-106 | Modals (CardDeliveryModal, BackdropSummary, StatusPage) rendered conditionally by `screen` |

**Finding:** No `useEffect` listening to `pathname` to `window.scrollTo(0,0)`. No `AnimatePresence` / `motion.div` / view transitions (`<ViewTransition>` or Framer Motion `layout`) between checkout steps. Navigation "stays down" — page does not scroll to top on route change.

## 9. Tailwind config (reference)

`apps/web/tailwind.config.js`
| Line | Key | Value |
|------|-----|-------|
| 9-13 | screens | sm 600px, md 840px, lg 1024px, xl 1280px, 2xl 1440px |
| 16-22 | colors.wompi | purple `#5B2E8C`, bg `#F8F7FF`, text `#1A1A1A` |
| 43-54 | gray | 50 `#F9FAFB` ... 900 `#111827` |
| 55-59 | green | 100 `#DCFCE7`, 500 `#22C55E`, 600 `#16A34A` |

## 10. Exact file:line index for fixes

| Concern | File:Line |
|---------|-----------|
| Header main row height 64px | `apps/web/src/components/layout/Header.tsx:64` |
| Header category row height 48px | `apps/web/src/components/layout/Header.tsx:122` |
| Total sticky header 112px | Header.tsx:64 + :122 |
| Stepper sticky top | `apps/web/src/features/checkout/ui/CheckoutStepper.tsx:32` |
| Stepper inner padding py-2 | `apps/web/src/features/checkout/ui/CheckoutStepper.tsx:33` |
| Stepper active pill h-7 px-3 text-xs | `apps/web/src/features/checkout/ui/CheckoutStepper.tsx:40` |
| CartPage wrapper pt-6 pb-12 | `apps/web/src/features/cart/ui/CartPage.tsx:69` |
| DeliveryForm wrapper pt-6 pb-12 | `apps/web/src/features/checkout/ui/DeliveryForm.tsx:163` |
| DeliveryForm sticky summary lg:top-24 | `apps/web/src/features/checkout/ui/DeliveryForm.tsx:402` |
| SummaryPage wrapper pt-8 pb-12 scroll-mt-[112px] | `apps/web/src/features/checkout/pages/SummaryPage.tsx:60` |
| SummaryPage confirmation icon w-16 h-16 mb-4 | `apps/web/src/features/checkout/pages/SummaryPage.tsx:62` |
| ProductPage wrapper pt-6 (no pb) | `apps/web/src/features/product/ui/ProductPage.tsx:103` |
| ProductGrid gap-6 | `apps/web/src/features/product/components/ProductGrid.tsx:30` |
| ProductCard stock badge white bg-white/90 | `apps/web/src/features/product/ui/ProductCard.tsx:72` |
| ProductCard EN STOCK text with count | `apps/web/src/features/product/ui/ProductCard.tsx:76` |
| App.tsx no scrollToTop | `apps/web/src/app/App.tsx:7-18` |
| main.tsx no scrollToTop | `apps/web/src/main.tsx:7-12` |
| Layout flex-col shell | `apps/web/src/app/Layout.tsx:16-19` |
| CheckoutPage main flex-1 | `apps/web/src/app/router.tsx:25` |
| No AnimatePresence / view transitions | `apps/web/src/app/router.tsx` (no motion import) |
| Tailwind screens | `apps/web/tailwind.config.js:9-13` |
| WARA green #B8FF9F available via custom CSS (not in tailwind config) | — |

## 11. Recommended precise fixes (audit only, not applied)

1. **Summary icon cut off:** ensure SummaryPage container has `pt-8 pb-12 scroll-mt-[112px]` (already present at line 60) and icon has positive `mt-4`/`mb-4` not negative margin (icon line 62 uses `mb-4`, OK). If still cut on initial paint, add `scroll-mt-[112px]` to the icon wrapper or a top `mt-[120px]` on first visible element.
2. **Footer gap on product pages:** add `pb-12` (or `pb-20`) to ProductPage wrapper line 103 to match CartPage/DeliveryForm/SummaryPage.
3. **Stock badge color:** change in-stock badge from `bg-white/90 text-[#0F1F1A]` to `bg-[#B8FF9F] text-[#0F1F1A]` (WARA green) at ProductCard.tsx line 72.
4. **Scroll to top on navigation:** add `useEffect` in `App.tsx` or `router.tsx` listening to `useLocation().pathname` calling `window.scrollTo(0,0)`.
5. **View transitions:** wrap route content in `AnimatePresence` + `motion.div` (Framer Motion) or use React `ViewTransition` API for step-to-step fade.

## Verification gate (to run after any fix)

- `cd apps/web && npx tsc -b --noEmit` → exit 0
- `cd apps/web && npx jest` → 96 tests pass
- `cd apps/web && npx vite build` → exit 0

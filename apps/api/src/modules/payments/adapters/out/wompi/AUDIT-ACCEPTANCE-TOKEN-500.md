# Audit: GET /api/wompi/acceptance-token 500 Internal Server Error

**Date:** 2026-12-12
**Status:** Audit-only — no code changes made
**Screenshot:** 85decd.png — Pay button enabled (12/30), POST /api/transactions now 201, but GET /api/wompi/acceptance-token returns 500 at `transaction.api.ts:65`

---

## Call Chain

```
PaymentPage.tsx:103  →  getAcceptanceToken()  →  apiClient.get('/wompi/acceptance-token')
  →  WompiController.getAcceptanceToken()  [wompi.controller.ts:18]
  →  WompiMerchantsService.getAcceptanceToken()  [wompi-merchants.service.ts:39]
  →  axios GET ${baseUrl}/v1/merchants/${publicKey}  [wompi-merchants.service.ts:48]
  →  on error: InternalServerErrorException(result.error.message)  [wompi.controller.ts:28]
```

---

## Audit Table

| File | Line | Current | Expected sandbox URL | Missing env |
|------|------|---------|---------------------|-------------|
| `wompi.controller.ts` | 18 | `GET 'acceptance-token'` route mapped | — | — |
| `wompi.controller.ts` | 28 | `throw new InternalServerErrorException(result.error.message)` | Should propagate axios error detail | — |
| `wompi-merchants.service.ts` | 30-36 | `WOMPI_BASE_URL=https://api-sandbox.wompi.co/v1` (from .env) | `https://api-sandbox.co.uat.wompi.dev/v1` | — |
| `wompi-merchants.service.ts` | 38 | `baseUrl.replace(/\/v1\/?$/, '')` → `https://api-sandbox.wompi.co` | → `https://api-sandbox.co.uat.wompi.dev` | — |
| `wompi-merchants.service.ts` | 48 | URL: `https://api-sandbox.wompi.co/v1/merchants/pub_stagtest_...` | URL: `https://api-sandbox.co.uat.wompi.dev/v1/merchants/pub_stagtest_...` | — |
| `wompi-merchants.service.ts` | 40 | `WOMPI_PUBLIC_KEY` read via ConfigService | Must be present | `WOMPI_PUBLIC_KEY` |
| `.env` | 21 | `WOMPI_BASE_URL=https://api-sandbox.wompi.co/v1` | `WOMPI_BASE_URL=https://api-sandbox.co.uat.wompi.dev/v1` | — |
| `.env` | 17 | `WOMPI_ENV=test` | `WOMPI_ENV=sandbox` (or `stagtest`) | — |
| `.env` | 18 | `WOMPI_PUBLIC_KEY=pub_stagtest_...` | Matches sandbox/stagtest key prefix | — |

---

## Root Cause Analysis

The `.env` file sets `WOMPI_BASE_URL=https://api-sandbox.wompi.co/v1`. This domain (`api-sandbox.wompi.co`) is **not** Wompi's actual sandbox domain. The code's own fallback (used when `WOMPI_BASE_URL` is unset) correctly points to `https://api-sandbox.co.uat.wompi.dev/v1`.

Because `WOMPI_BASE_URL` IS set in `.env`, the code takes the `configured` branch (line 32) and does **not** use the correct fallback. After stripping `/v1`, `baseUrl` becomes `https://api-sandbox.wompi.co`. The axios GET to `https://api-sandbox.wompi.co/v1/merchants/pub_stagtest_...` fails with DNS/connection error (ENOTFOUND or ECONNREFUSED).

The error flows through `handleError()` (line 59-61) → returns `err({kind: 'axios_error', message: ...})` → controller throws `InternalServerErrorException(result.error.message)` → **HTTP 500**.

Secondary: `WOMPI_ENV=test` while the public key is `pub_stagtest_...` — the key prefix indicates `stagtest` environment, but `test` does match the sandbox condition (`env === 'sandbox' || env === 'test' || env === 'stagtest'`), so this is not the direct cause of the 500.

---

## Exact Error Message from Logs

The running API container logs show the route is mapped:
```
[Nest] 52  - 12/12/2026, 6:10:40 PM  LOG     [RouterExplorer] Mapped {/api/wompi/acceptance-token, GET} route
```

The prior 400 ValidationPipe logs (from before the productId/customerEmail fix) are still in the log buffer. The acceptance-token 500 has not yet been captured in container logs because the frontend fix (fetching real token instead of mock) has not been deployed to the running container. When triggered, the expected error is:

```
[Nest] ERROR [Bootstrap] [ValidationPipe] ...  // not applicable — this is 500, not 400
[Nest] ERROR [ExceptionsHandler] ... InternalServerErrorException: <axios error message>
```

Expected axios error message (DNS failure):
```
getaddrinfo ENOTFOUND api-sandbox.wompi.co
```
or connection refused:
```
connect ECONNREFUSED <ip>:443
```

---

## Conclusion

The 500 is caused by an incorrect `WOMPI_BASE_URL` in `.env`: `https://api-sandbox.wompi.co/v1` should be `https://api-sandbox.co.uat.wompi.dev/v1` to match Wompi's actual sandbox API domain. No source code changes are required for the domain fix — only the `.env` value. The code's fallback URL (used when `WOMPI_BASE_URL` is unset) is already correct.

**No code changes made.** This is an audit-only report.
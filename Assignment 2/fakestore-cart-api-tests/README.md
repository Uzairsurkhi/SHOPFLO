# Fake Store API — Cart CRUD Test Suite

Automated API tests for [Fake Store API](https://fakestoreapi.com/) cart operations: **POST**, **GET**, **PUT/PATCH**, and **DELETE**.

## Framework choice

| Layer | Choice | Why |
|-------|--------|-----|
| Runner | **Vitest** | Fast ESM-native runner, `describe.each` for data-driven cases, built-in snapshots for contract tests, low config overhead |
| HTTP | **Axios** | Predictable status handling (`validateStatus`), easy auth headers, clear error surfaces for negative tests |
| Validation | **Zod** | Runtime schema checks on every happy-path response; shared types between client and assertions |
| Language | **TypeScript** | Safer fixtures, refactor-friendly client wrapper, IDE support for API contracts |

This stack keeps tests **readable as specifications** while staying lightweight enough for CI (no browser, no JVM).

## Quick start

```bash
cd fakestore-cart-api-tests
cp .env.example .env   # optional overrides
npm install
npm test
```

Targeted runs:

```bash
npm run test:cart
npm run test:auth
npm run test:contract
npm run test:update-snapshots   # after intentional API shape changes
```

## Coverage map

| Area | Location | Examples |
|------|----------|----------|
| **GET** positive/negative | `tests/cart/cart.get.spec.ts` | List, by id, by user, query params; 404 for missing id |
| **POST** | `tests/cart/cart.post.spec.ts` | Create single/multi line; empty products, malformed body |
| **PUT/PATCH** | `tests/cart/cart.put.spec.ts` | Update seeded cart; 404; client-side validation |
| **DELETE** | `tests/cart/cart.delete.spec.ts` | Delete created cart; 404 |
| **CRUD flow** | `tests/cart/cart.crud-flow.spec.ts` | End-to-end POST → GET → PUT → DELETE |
| **Data-driven** | `tests/cart/cart.data-driven.spec.ts` | Same POST scenario over **5 product IDs** |
| **Auth** | `tests/auth/cart-auth.spec.ts` | Login success/failure, Bearer token, unauthenticated behavior |
| **Contract (senior)** | `tests/contract/cart-response.contract.spec.ts` | Shape snapshots + `shapesMatch` guard |

Schemas live in `src/schemas/`; the typed client is in `src/client/api-client.ts`.

## Extension plan

1. **Parallelisation** — Enable `pool: 'threads'` and tag suites (`@smoke`, `@contract`) so PRs run smoke tests in parallel while contract snapshots run on main.
2. **Reporting** — Add `@vitest/coverage-v8` and Allure/HTML reporters; publish artifacts from GitHub Actions.
3. **CI matrix** — Schedule hourly runs against production plus a mock server (WireMock/Prism) for deterministic negative cases.
4. **AI leverage** — On failure, attach response body + Zod diff to the report; use codegen to expand `productIds` tables from OpenAPI when the upstream spec is published.

## Notes on Fake Store API behavior

- Write operations return realistic JSON but **do not persist** to the backing store (documented mock semantics).
- Auth returns a JWT; cart endpoints are largely public, but tests document behavior **with and without** `Authorization: Bearer`.
- Default credentials match official docs: `mor_2314` / `83r5^_` (override via `.env`).

## Project layout

```
src/
  client/       # HTTP client + auth
  schemas/      # Zod contracts
  fixtures/     # Cart payloads
  utils/        # Schema helpers + shape extraction
tests/
  cart/         # CRUD + data-driven
  auth/         # Login + Bearer scenarios
  contract/     # Shape snapshot contract tests
```

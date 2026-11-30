# SouqTech Backend — API Contract

Shared contract for all endpoints. Public catalogue/search routes are owned by
Person 1; protected/workflow routes are owned by Person 2. Conventions below
apply to both.

## Conventions

- Routes are mounted at root (no `/api` prefix).
- Auth: `Authorization: Bearer <jwt>` on protected routes. JWT payload:
  `{ sub: userId, role: 'customer' | 'merchant' | 'admin' }`.
- IDs are MongoDB ObjectIds. `idOrSlug` params accept either.
- DTO field names are flat (`productId`, `merchantId`, `partId`,
  `deviceModelId`, `ownerId`).

### Error format

```json
{ "statusCode": 400, "message": ["price must not be less than 0"], "error": "Bad Request", "timestamp": "2026-11-29T00:00:00.000Z", "path": "/offers" }
```

Codes: `400` validation, `401` unauthenticated, `403` forbidden
(role/ownership/unapproved), `404` not found, `409` conflict.

### Pagination

List endpoints accept `page` (≥1, default 1) and `limit` (1–100, default 20)
and return a flat shape:

```json
{ "data": [...], "total": 137, "page": 1, "limit": 20, "totalPages": 7 }
```

Note: `forbidNonWhitelisted` is on — unknown query/body fields return 400.
Clients must send only documented params.

### Response envelope

A global interceptor wraps every successful response:

```json
{ "success": true, "data": { "...": "payload" }, "timestamp": "2026-11-29T00:00:00.000Z" }
```

Paginated list responses keep their fields flat alongside the envelope:

```json
{ "success": true, "data": [...], "total": 137, "page": 1, "limit": 20, "totalPages": 7, "timestamp": "2026-11-29T00:00:00.000Z" }
```

Errors are not wrapped — they use the error format below. Rate limiting
returns `429` when the limit is exceeded (100 req/min per IP globally,
10 req/min on `POST /auth/login` and `POST /auth/register`).

## Role rules

| Route group | Access |
|---|---|
| `POST /auth/register`, `POST /auth/login`, `POST /auth/forgot-password`, `POST /auth/reset-password` | Public |
| `GET /auth/me`, `GET /users/me` | Any authenticated user |
| `GET /favorites`, `POST /favorites`, `DELETE /favorites/:productId` | Any authenticated user |
| `GET /comparisons`, `POST /comparisons`, `DELETE /comparisons/:id` | Any authenticated user |
| `POST /reports`, `GET /reports/mine` | Any authenticated user |
| `POST /merchants/applications`, `GET /merchants/applications/me` | Authenticated |
| `GET /merchants`, `GET /merchants/:idOrSlug` | Public (approved only, public fields; directory capped at 200) |
| `POST /offers`, `PATCH /offers/:id`, `GET /offers/mine` | Auth + `merchant` role + approved merchant + ownership |
| `GET /offers?product=` | Public |
| `GET /compatibility`, `GET /compatibility/device-models/:id/parts` | Public |
| `GET /admin/*` | Auth + `admin` role |

## Endpoints — Person 2 (implemented)

### Auth

| Method & path | Body → Response |
|---|---|
| `POST /auth/register` | `{email, password, fullName, phone?}` → `201` public user (role forced `customer`, bcrypt hash) |
| `POST /auth/login` | `{email, password}` → `200 {accessToken, user}`; `401` bad credentials; `403` suspended |
| `POST /auth/forgot-password` | `{email}` → `200 {message}`; includes `devToken` **only when `NODE_ENV !== 'production'`**. Throttled 5/hour. Response is identical for unknown emails |
| `POST /auth/reset-password` | `{token, password}` → `200 {message}`; `400` on invalid/expired token (1h TTL, SHA-256 hashed at rest) |
| `GET /auth/me` | Bearer → current public user |
| `GET /users/me` | Bearer → same as `/auth/me` |

### User engagement

| Method & path | Access | Notes |
|---|---|---|
| `GET /favorites` | Bearer | Favorite products populated with public product fields |
| `POST /favorites` | Bearer | `{productId}` — idempotent upsert |
| `DELETE /favorites/:productId` | Bearer | `{removed: boolean}` |
| `GET /comparisons` | Bearer | Saved comparisons with `productIds` populated |
| `POST /comparisons` | Bearer | `{name?, productIds[]}` — all IDs must reference active products |
| `DELETE /comparisons/:id` | Bearer | Owner-only delete |
| `POST /reports` | Bearer | `{type: 'product'\|'merchant'\|'offer', targetId, reason}`; validates product/merchant targets exist |
| `GET /reports/mine` | Bearer | Caller's reports, newest first |

### Merchant application & admin moderation

| Method & path | Access | Notes |
|---|---|---|
| `POST /merchants/applications` | Bearer | `ApplyMerchantDto` (name required; `owner`/`status`/`slug` set server-side, `status=pending`). `409` if a pending/approved application already exists |
| `GET /merchants/applications/me` | Bearer | Caller's merchant docs incl. `status` |
| `GET /admin/merchants?status=&page=&limit=` | Admin | Paginated, all statuses |
| `PATCH /admin/merchants/:id/status` | Admin | `{status, reason?}` → updated merchant; `reason` persisted as `statusReason`. Approving also grants the owner `merchant` role (admins keep `admin`) |
| `GET /admin/users?q=&role=&status=&page=&limit=` | Admin | Paginated; `q` matches email/fullName; password fields never returned |
| `GET /admin/products?q=&type=&isActive=&page=&limit=` | Admin | Paginated; `q` matches name/nameAr/slug/brand/model+part numbers/catalogCode/aliases; `isActive=true|false` |
| `GET /admin/device-models?page=&limit=` | Admin | Paginated, all device models |
| `GET /admin/offers?status=&merchantId=&page=&limit=` | Admin | Paginated; merchant + product populated (public fields) |
| `GET /admin/reports?status=&page=&limit=` | Admin | Paginated; `status` ∈ `open`/`reviewed`/`resolved`/`dismissed`; reporter populated |

### Merchant offer management

| Method & path | Access | Notes |
|---|---|---|
| `POST /offers` | Merchant (approved, owner) | `MerchantOfferDto` (`productId` required, `merchantId` not accepted — server derives it). `409` on duplicate product+merchant offer |
| `PATCH /offers/:id` | Merchant owner | `UpdateOfferDto`; `status: "inactive"` deactivates. `403` for other merchants' offers; non-approved merchants cannot set `status: active` |
| `GET /offers/mine?page=&limit=` | Merchant | Caller's offers, all statuses — **paginated** `PaginatedResult` (shape changed from array; frontend `getMyOffers` must consume the envelope) |
| `GET /offers?product=<idOrSlug>` | Public | Active offers from approved merchants only; **bare array**, hard-capped at 100; `condition`, `availability`, `sort` (`price_asc`/`price_desc`/`newest`). `page`/`limit` accepted but not applied on this branch |
| `GET /offers` (no `product`) | Public | All active offers from approved merchants — `PaginatedResult` |

### Compatibility

| Method & path | Access | Notes |
|---|---|---|
| `GET /compatibility?deviceModelId=&partId=&limit=` | Public | At least one id param required; **bare array** capped at 100 (`limit` ≤ 100); returns records with populated part + deviceModel and evidence `status` |
| `GET /compatibility/device-models/:deviceModelId/parts` | Public | Parts compatible with a device model, each with `status` — `merchant_reported`/`community_reported` are visibly unverified; capped at 100 |
| `GET /admin/compatibilities?status=&page=&limit=` | Admin | Review queue (e.g. `status=merchant_reported`) |
| `POST /admin/compatibilities` | Admin | `CreateCompatibilityDto`; validates part is a `spare_part` product and device model exists; `409`-style `400` on duplicate pair |
| `PATCH /admin/compatibilities/:id/review` | Admin | `ReviewCompatibilityDto {status, notes?}` → sets `status`, `reviewedBy`, `reviewedAt` |
| `GET /admin/audit-logs?entityType=&actorId=&page=&limit=` | Admin | Paginated (default limit 50, max 200); `entityType` matches the action prefix (e.g. `offer` → `offer.*`); `actor` populated |

## Person 1 public routes (for reference)

- `GET /categories`, `GET /categories/:idOrSlug`
- `GET /catalog`, `GET /catalog/:idOrSlug`, `GET /catalog/device-models`
- `GET /search?q=&categoryId=&brand=&type=&device=&condition=&availability=&sort=&page=&limit=`
- `GET /catalog` also accepts `device=<modelNumber|model|ObjectId>` to filter products by device model
- `GET /merchants`, `GET /merchants/:idOrSlug` — public merchant objects include `district`, `address`, `specialties`, `verified`, and `services` (workshop service menus)

All list endpoints return the flat pagination shape above.

## Open items

1. Whether merchants may self-submit compatibility records — currently admin-only.
2. JWTs are stateless — suspending a *user* doesn't revoke existing tokens (merchant suspension does hide offers immediately since public queries filter on merchant status).

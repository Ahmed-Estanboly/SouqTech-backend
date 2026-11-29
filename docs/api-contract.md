# SouqTech Backend — API Contract (Person 2 scope)

Shared contract for the protected/workflow endpoints owned by Person 2.
Public catalogue/search endpoints are owned by Person 1; conventions below apply to both.

## Conventions

- Base URL: `/api` is **not** used; routes are mounted at root (e.g. `POST /auth/login`).
- Auth: `Authorization: Bearer <jwt>` on protected routes. JWT payload: `{ sub: userId, role: UserRole }`.
- Request user context available to guards/services as `{ id, role, status }`.
- IDs are MongoDB ObjectIds (`IsMongoId` validated).
- DTO field names are flat (`productId`, `merchantId`, `ownerId`, `partId`, `deviceModelId`) per existing DTOs — services map them to schema refs.

### Error format

NestJS default exception shape, kept consistent:

```json
{ "statusCode": 400, "message": ["price must not be less than 0"], "error": "Bad Request", "timestamp": "2026-11-29T00:00:00.000Z", "path": "/offers" }
```

Use standard codes: `400` validation, `401` unauthenticated, `403` forbidden (role/ownership), `404` not found, `409` conflict (e.g. duplicate offer for product+merchant).

### Pagination

List endpoints accept `page` (≥1, default 1) and `limit` (1–100, default 20) and return:

```json
{ "data": [...], "meta": { "page": 1, "limit": 20, "total": 137 } }
```

## Role rules

| Route group | Access |
|---|---|
| `POST /auth/register`, `POST /auth/login` | Public |
| `GET /auth/me` | Any authenticated user |
| `POST /merchants/applications` | Authenticated (`customer` or `merchant` role) |
| `GET /merchants/applications/me` | Authenticated owner |
| `GET /merchants/:id` (public profile) | Public — **must exclude** private verification data (there is none in schema yet; keep `owner` ref and internal fields out of public serializer) |
| `POST /offers` | Authenticated, role `merchant`, merchant `status === approved`, and merchant owned by caller |
| `PATCH /offers/:id`, `POST /offers/:id/deactivate` | Same as above **plus** offer.merchant.owner === caller |
| `GET /compatibility` lookups | Public |
| `POST /compatibility`, `PATCH /compatibility/:id` | Admin only (merchant-submitted compat is created via merchant flow or admin review — see note) |
| `GET /admin/merchants`, `PATCH /admin/merchants/:id/status` | Admin only |
| `GET /admin/compatibilities`, `PATCH /admin/compatibilities/:id/review` | Admin only |

Notes / decisions to confirm with Person 1:

- `POST /auth/register` must **not** accept `role: admin` or `role: merchant` from the public — restrict to `customer`; merchant access comes through the application flow. `RegisterDto.role` needs constraining.
- Offer create: `status` may only be `active`/`inactive` and only when merchant is approved; server must force `merchantId` from the caller's merchant, ignoring client-supplied value.
- Suspended/rejected/pending merchants: cannot create/edit offers; their existing offers must be excluded from public reads (Person 1's queries filter on merchant status).
- Compatibility `status` semantics: `confirmed` requires admin review (`reviewedBy`, `reviewedAt` set); merchants may only submit `merchant_reported`.

## Endpoints — Person 2

### Auth

| Method & path | Auth | Body → Response |
|---|---|---|
| `POST /auth/register` | Public | `RegisterDto` → `201 { user }` (password hashed with bcrypt, role forced to `customer`) |
| `POST /auth/login` | Public | `LoginDto` → `200 { accessToken, user: { id, email, role, status } }`; `401` on bad credentials; `403` if user suspended |
| `GET /auth/me` | Bearer | → `200 { id, email, role, status, fullName?, phone? }` |

### Merchant application & admin moderation

| Method & path | Auth | Body → Response |
|---|---|---|
| `POST /merchants/applications` | Bearer (customer/merchant) | `CreateMerchantDto` minus `ownerId`/`status` (server sets `owner` = caller, `status` = `pending`) → `201 Merchant` |
| `GET /merchants/applications/me` | Bearer | → caller's merchant(s) incl. `status` |
| `GET /admin/merchants?status=pending&page&limit` | Admin | → paginated merchants |
| `PATCH /admin/merchants/:id/status` | Admin | `SetMerchantStatusDto { status, reason? }` → updated merchant; `approved`/`rejected`/`suspended` allowed |

### Merchant offer management

| Method & path | Auth | Body → Response |
|---|---|---|
| `POST /offers` | Bearer merchant (approved, owner) | `CreateOfferDto` (`merchantId` ignored/overridden) → `201 Offer`; `409` if offer already exists for product+merchant (unique index) |
| `PATCH /offers/:id` | Bearer merchant (owner of offer's merchant) | `UpdateOfferDto` → updated offer; `403` if not owner; `404` if missing |
| `POST /offers/:id/deactivate` | Bearer merchant (owner) | → sets `status: inactive`; alternative: `PATCH /offers/:id` with `{ status: "inactive" }` — pick one, keep both out to avoid confusion |
| `GET /offers/mine` | Bearer merchant | → caller's offers (all statuses) for management UI |

### Compatibility

| Method & path | Auth | Body → Response |
|---|---|---|
| `GET /compatibility?deviceModelId=&partId=` | Public | → compatibility record incl. `status` and `notes`; part/deviceModel populated or summarized |
| `GET /compatibility/device-models/:id/parts` | Public | → parts compatible with a device model, each with evidence `status` — `merchant_reported`/`community_reported` must be visibly unverified |
| `POST /compatibility` | Admin (or approved merchant submitting own report — decide) | `CreateCompatibilityDto` → `201`; merchant-submitted forced to `status: merchant_reported`, `source: merchant` |
| `PATCH /compatibility/:id` | Admin | `UpdateCompatibilityDto` / `ReviewCompatibilityDto` → sets `status`, `reviewedBy`, `reviewedAt`, `notes` |
| `GET /admin/compatibilities?status=merchant_reported` | Admin | → paginated review queue |

## Open items to settle with Person 1

1. Whether merchants can self-submit compatibility records (`source: merchant`) or only admins create them.
2. Public merchant profile serializer — confirm which fields are public (`name`, `nameAr`, `city`, `type`, public contact?) vs private.
3. Whether `DeactivateOffer` is a dedicated route or just `PATCH` with `status: inactive` (recommend PATCH only).
4. Confirm Person 1's public offer queries exclude offers whose merchant is not `approved`.

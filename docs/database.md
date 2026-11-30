# Database notes — collections, indexes, and seeding

Person 1 owns all schema, index, and seeder changes. This document is the
handoff reference for Person 2 and the frontend team.

## Connection

- Env var: `MONGODB_URI` (MongoDB Atlas connection string, required).
- The app connects via `MongooseModule.forRootAsync` in `src/app.module.ts`.
- Seed command: `npm run seed` (idempotent — upserts on unique keys, safe to re-run).
- Seed source: `src/database/seed-data.ts` + `src/database/seed.ts`.

## Collections

| Collection | Schema | Purpose |
|---|---|---|
| `users` | `src/users/schemas/user.schema.ts` | Accounts. `role`: `customer`/`merchant`/`admin`; `status`: `active`/`suspended`. `passwordHash` is `select:false` and bcrypt-hashed; `passwordResetToken` (SHA-256 hash, `select:false`) + `passwordResetExpires` support forgot/reset password. |
| `merchants` | `src/merchants/schemas/merchant.schema.ts` | Shop/workshop profiles owned by a `User`. `status`: `pending`/`approved`/`rejected`/`suspended`; `statusReason` stores the admin's reason. Public fields include `district`, `address`, `specialties[]`, `verified`, and embedded `services[]` (`name`/`description`/`price`/`currency`/`unit`/`turnaround`/`isActive`). |
| `categories` | `src/categories/schemas/category.schema.ts` | Hierarchical catalogue categories (`parent` self-ref, `productTypes` filter) with `comparisonGroup`, `image`, `blurb`. |
| `products` | `src/catalog/schemas/product.schema.ts` | Canonical product/part identity shared by all sellers. `type`: `device`/`spare_part`; `specifications` is a normalized Mixed map; `specs` is a `{label, value}[]` array; plus `summary`, `catalogCode`, `released` (year), `image`, `comparisonGroup`. |
| `device_models` | `src/catalog/schemas/device-model.schema.ts` | Device models a part can be compatible with; `catalogCode`, `year`, `image`. |
| `offers` | `src/offers/schemas/offer.schema.ts` | A merchant's listing for a product: `price`, `currency`, `condition`, `availability`, `status` (`active`/`inactive`). Unique per `{product, merchant}`. |
| `compatibilities` | `src/compatibility/schemas/compatibility.schema.ts` | Part ↔ device-model link with evidence `status` (`confirmed`/`merchant_reported`/`community_reported`/`unknown`) and `source`. Unique per `{part, deviceModel}`. |
| `favorites` | `src/favorites/schemas/favorite.schema.ts` | Per-user favorite products. Unique per `{user, product}`. |
| `saved_comparisons` | `src/comparisons/schemas/saved-comparison.schema.ts` | Per-user saved comparisons: `name?`, `productIds[]`. |
| `reports` | `src/reports/schemas/report.schema.ts` | User-submitted reports: `type` (`product`/`merchant`/`offer`), `targetId`, `reason`, `status` (`open`/`reviewed`/`resolved`/`dismissed`). |
| `audit_logs` | `src/audit/schemas/audit-log.schema.ts` | Append-only audit trail: `actor`, `action`, `entityId`, `meta`, `createdAt`. |

## Indexes

### users
- `email` — unique (stored lowercase)

### merchants
- `owner` — lookup merchant docs by owner user (applications, offer ownership)
- `slug` — unique
- `status` — admin filtering and approved-merchant lookups

### categories
- `slug` — unique
- `parent` — subcategory lookups

### products
- `slug` — unique
- `brand`, `category`, `type`, `modelNumber`, `partNumber`, `deviceModel` — single-field indexes for filters and detail lookups
- `product_search_text` — text index on `name`, `nameAr`, `brand`, `brandAr`, `modelNumber`, `partNumber`, `aliases`
- `{ category: 1, type: 1, isActive: 1 }` — compound browse index (added during catalogue API work)
- `comparisonGroup` — single-field index for compare-group queries

### device_models
- `brand`, `modelNumber` — single-field indexes
- `device_model_search_text` — text index on `brand`, `model`, `modelNumber`, `aliases`

### offers
- `product`, `merchant`, `status` — single-field indexes
- `{ product: 1, merchant: 1 }` — unique (one offer per merchant per product)
- `{ product: 1, status: 1 }` — public offer listing per product
- `{ merchant: 1, status: 1 }` — merchant offer management and active-offer counts

### compatibilities
- `part`, `deviceModel` — single-field indexes
- `{ part: 1, deviceModel: 1 }` — unique
- `{ deviceModel: 1, status: 1 }` — parts-by-model listing ordered by evidence strength

### favorites
- `user` — single-field index
- `{ user: 1, product: 1 }` — unique

### saved_comparisons
- `user` — single-field index
- `{ user: 1, createdAt: -1 }` — per-user listing

### reports
- `user` — single-field index
- `{ user: 1, createdAt: -1 }` — per-user listing

### audit_logs
- `actor` — single-field index
- `action` — single-field index
- `createdAt` — TTL-free chronological ordering (no expiry)

## Query-shape notes for Person 2

- Public offer/catalogue reads always filter `offers.status = 'active'` and
  `merchants.status = 'approved'` — keep those predicates so the indexes above
  are used.
- Search endpoints currently use anchored case-insensitive regex over bilingual
  fields (supports Arabic/Latin/mixed input and exact identifiers); the text
  indexes are available if full-text search is needed later.
- `idOrSlug` route params accept either a 24-char hex ObjectId or a slug; the
  helper is `idOrSlugFilter()` in `src/common/utils.ts`.

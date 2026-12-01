# SouqTech Backend

Backend API for SouqTech — a multi-vendor electronics catalogue with merchant offers, spare-part compatibility tracking, and admin moderation. Built with [NestJS](https://nestjs.com) and [MongoDB Atlas](https://www.mongodb.com/atlas) (Mongoose).

Frontend: [SouqTech-Frontend](https://github.com/Hasan-Dw/SouqTech-Frontend)

## Tech stack

- NestJS 12 (TypeScript, ESM)
- MongoDB Atlas via `@nestjs/mongoose` / Mongoose 9
- JWT auth (`@nestjs/jwt`, `passport`), `bcrypt` password hashing
- `class-validator` / `class-transformer` DTO validation
- `@nestjs/swagger` for API docs (setup pending)
- Vitest for unit/e2e tests, oxlint + Prettier

## Prerequisites

- Node.js 20+
- A MongoDB Atlas cluster (or any MongoDB connection string)

## Setup

```bash
npm install
```

Create a `.env` file in the project root:

```env
MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/<db>
JWT_SECRET=<random-secret>   # required for auth tokens; generate with: node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
CORS_ORIGINS=https://your-frontend.example.com   # comma-separated allowed origins
NODE_ENV=production   # hides Swagger /docs and disables devToken in forgot-password
PORT=3000   # optional locally; platforms like Railway inject it automatically
```

`MONGODB_URI` and `JWT_SECRET` are required — the app fails fast at startup if they're missing. Never commit `.env` or real credentials.

## Database seeding

The seeder is idempotent (upserts on unique keys) and safe to re-run:

```bash
npm run seed
```

It populates users, merchants (all approval states), categories, device models, products, offers, and compatibility records — covering the demo scenarios in the work plan.

### Seed accounts

| Email | Password | Role |
|---|---|---|
| `admin@souqtech.dev` | `Admin@12345` | admin |
| `owner@apex.dev` | `Password123!` | merchant (approved) |
| `owner@novatech.dev` | `Password123!` | merchant (approved) |
| `owner@quantel.dev` | `Password123!` | merchant (approved) |
| `owner@pendingsouq.dev` | `Password123!` | merchant (pending) |
| `owner@rejecteddeals.dev` | `Password123!` | merchant (rejected) |
| `owner@suspended.dev` | `Password123!` | merchant (suspended) |
| `owner@sahara.dev` | `Password123!` | merchant (approved store) |
| `owner@deepfix.dev` | `Password123!` | merchant (approved workshop) |
| `customer@demo.dev` | `Password123!` | customer |

> Note: some ISPs/networks block outbound port 27017 (MongoDB's port). If the seed or app can't reach Atlas, try a VPN, mobile hotspot, or a different network.

## Running the app

```bash
# development (watch mode)
npm run start:dev

# production
npm run build
npm run start:prod
```

The API listens on `PORT` (default `3000`). Public catalogue/search endpoints are implemented; auth, merchant write, and admin workflows are implemented per module.

## Scripts

| Command | Description |
|---|---|
| `npm run start:dev` | Run in watch mode |
| `npm run build` | Compile to `dist/` |
| `npm run seed` | Build + seed the database |
| `npm test` | Unit tests (Vitest) |
| `npm run test:e2e` | E2E tests |
| `npm run lint` | oxlint (type-aware) |
| `npm run format` | Prettier write |

## Project structure

```
src/
  admin/           # Admin moderation (merchant status, compatibility review, audit logs)
  audit/           # Audit log collection + writer for admin/offer actions
  auth/            # Login / registration / password reset, JWT
  catalog/         # Canonical products + device models + specifications
  categories/      # Catalogue taxonomy + comparison groups
  common/          # Shared enums/constants
  compatibility/   # Part ↔ device-model relationships + evidence status
  comparisons/     # Saved product comparisons per user
  database/        # Seed script + seed data
  favorites/       # Per-user favorite products
  merchants/       # Merchant profiles, applications, approval state, services
  offers/          # Merchant-specific price/condition/availability listings
  reports/         # User-submitted product/merchant/offer reports
  search/          # Product & part search, filters, sorting
  users/           # User accounts and roles
```

Each domain module follows the same layout: `*.module.ts`, `*.controller.ts`, `*.service.ts`, `dto/`, `schemas/` (Mongoose).

## Public catalogue API

All routes below are public (no auth). Detail endpoints accept either a MongoDB `ObjectId` or a slug (`idOrSlug`). Responses use the global envelope `{ success, data, timestamp }`; paginated lists add `total`, `page`, `limit`, `totalPages` at the top level. See `docs/api-contract.md` for the full contract and `docs/database.md` for collections/indexes.

| Endpoint | Description |
|---|---|
| `GET /categories` | All categories with `productCount` of active products |
| `GET /categories/:idOrSlug` | Category detail with `productCount` and `children` subcategories |
| `GET /catalog` | Canonical product list. Query: `categoryId`, `brand`, `type` (`device`/`spare_part`), `device` (model number or model name), `sort` (`relevance`/`price_asc`/`price_desc`/`newest`), `page`, `limit` |
| `GET /catalog/:idOrSlug` | Product detail: normalized `specifications`, populated `category`/`deviceModel`, and `offers` from approved merchants only, plus `offerCount`, `minPrice`, `latestOfferAt` |
| `GET /catalog/device-models` | Device model search. Query: `q`, `brand`, `page`, `limit` |
| `GET /catalog/device-models/:id` | Device model detail (id, model number, or model name) with populated `compatibilities` — compatible parts sorted by evidence strength (`confirmed` → `merchant_reported` → `community_reported` → `unknown`) |
| `GET /merchants` | Approved merchant directory, paginated. Query: `page`, `limit`, `type` (`store`/`workshop`). Each merchant includes `activeOfferCount`; pending/rejected/suspended merchants are excluded; the owner user reference is never exposed |
| `GET /merchants/:idOrSlug` | Public merchant profile (same fields as directory) |
| `GET /stats` | Public platform stats: `totalProducts`, `totalDevices`, `totalSpareParts`, `totalDeviceModels`, `totalMerchants`, `totalOffers`, `totalCategories` |
| `GET /offers` | Paginated list of all active offers from approved merchants. Query: `page`, `limit`, `sort`, `condition`, `availability`. Each offer includes populated `product` and public `merchant` objects |
| `GET /offers?product=<idOrSlug>` | Active offers for one product, for price/condition comparison. Query: `condition`, `availability`, `sort` (`price_asc`/`price_desc`/`newest`). Each offer includes `price`, `currency`, `condition`, `availability`, `quantity`, `description`, `updatedAt`, populated `product`, and a public `merchant` object |
| `GET /compatibility` | Compatibility records, paginated (`page`, `limit`). Query: `deviceModelId` and/or `partId` (one required). Evidence-strength ordering applies within each page |
| `GET /compatibility/device-models/:id/parts` | Compatible parts for a device model, ranked by evidence strength |
| `GET /search` | Product & spare-part search. Query: `q` (Arabic or Latin, matches name/nameAr/brand/model/part number/aliases), `categoryId`, `brand`, `type`, `device`, `condition`, `availability`, `sort`, `page`, `limit` |

### Authenticated endpoints

| Endpoint | Description |
|---|---|
| `POST /auth/forgot-password` | Request a password-reset token (throttled 5/hour). Returns `devToken` only when `NODE_ENV` is not `production` |
| `POST /auth/reset-password` | Reset password with `{ token, password }` |
| `GET /favorites` · `POST /favorites` · `DELETE /favorites/:productId` | Per-user favorite products |
| `GET /comparisons` · `POST /comparisons` · `DELETE /comparisons/:id` | Saved product comparisons (`{ name?, productIds[] }`) |
| `POST /reports` · `GET /reports/mine` | Submit/list reports about a `product`, `merchant`, or `offer` |
| `GET /admin/audit-logs?limit=` | Admin-only audit trail (merchant status changes, compatibility reviews, offer writes) |
| `GET /admin/stats` | Admin-only dashboard stats: user/merchant/product/offer/compatibility/report counts grouped by role and status |
| `GET /merchants/me` | Authenticated — the caller's own merchant profiles (any status), same data as `GET /merchants/applications/me` |

Rules enforced on every public read:

- Only `active` offers from `approved` merchants are returned — suspended/unapproved merchants and inactive offers are hidden everywhere.
- `condition`/`availability` filters apply to offers; products with no matching offer are excluded.
- Price sorting uses each product's cheapest active offer; products without offers sort last.

### Seeded examples for demos

- Flagship laptop with 5 comparable offers: `apexbook-pro-15-laptop-i7-512gb` (prices $790–$899 across `quantel-parts`, `sahara-mobile`, `novatech-store`, `deepfix-workshop`, `apex-trading`; a 6th cheaper offer from `suspended-gadgets` is correctly hidden)
- Component categories: `processors`, `graphics-cards`, `memory`, `storage`, `monitors` — 6 products each with `comparisonGroup`, `catalogCode`, `released`, `summary`, `specs`, and `images`
- Device intelligence: 11 real-brand models (ASUS ROG Zephyrus G16, TUF A15, Lenovo Legion 5 Pro, Dell XPS 15, HP Victus 15, MacBook Pro 14" M3, MacBook Air M2, Galaxy S24 Ultra, Redmi Note 13, iPhone 15 Pro, Galaxy Tab S9) each with 4–5 compatible parts covering `confirmed`/`merchant_reported`/`community_reported` statuses; try `GET /catalog/device-models/G614JV-2025` or `GET /compatibility/device-models/<id>/parts`
- Real photos: device models, spare parts, and categories carry `images` arrays of CC-licensed photos (see `src/database/device-images.ts`, generated by `scripts/fetch-device-images.mjs`)
- Workshops with service menus: `quantel-parts`, `deepfix-workshop` (services expose `name`/`price`/`currency`/`turnaround`)
- Arabic search: `لابتوب`, `بطارية نوفا`; Latin/identifier search: `ABP-15`, `NPX12-BAT`, `ApexBook`
- Merchant slugs: `apex-trading`, `novatech-store`, `quantel-parts`, `sahara-mobile`, `deepfix-workshop` (approved); `pending-souq`, `rejected-deals`, `suspended-gadgets` (hidden publicly)

## Domain model

- **Product** — canonical identity for a device or spare part (one per real-world item, regardless of seller)
- **Offer** — a merchant's listing for a product: price, currency, condition (`new`/`used`/`refurbished`), availability, status
- **Merchant** — shop/workshop profile with approval status (`pending`/`approved`/`rejected`/`suspended`), separate from the owner `User`
- **Compatibility** — explicit part ↔ device-model link with evidence status (`confirmed`, `merchant_reported`, `community_reported`, `unknown`) — unverified reports are never presented as guaranteed fit
- **AuditLog** — append-only trail of admin moderation and merchant offer writes
- **Favorite / Report / SavedComparison** — per-user engagement collections

## Observability

Production telemetry (traces, errors, logs, metrics) can be sent to [NestJS Observe](https://observe.nestjs.com) via `npx @nestjs/observe link`. See `AGENTS.md` for details.

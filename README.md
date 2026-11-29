# SouqTech Backend

Backend API for SouqTech — a multi-vendor electronics catalogue with merchant offers, spare-part compatibility tracking, and admin moderation. Built with [NestJS](https://nestjs.com) and [MongoDB Atlas](https://www.mongodb.com/atlas) (Mongoose).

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
PORT=3000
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

The API listens on `PORT` (default `3000`). Currently scaffolded endpoints return placeholder data; business logic is implemented per module.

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
  admin/           # Admin moderation (merchant status, compatibility review)
  auth/            # Login / registration, JWT
  catalog/         # Canonical products + device models + specifications
  categories/      # Catalogue taxonomy
  common/          # Shared enums/constants
  compatibility/   # Part ↔ device-model relationships + evidence status
  database/        # Seed script + seed data
  merchants/       # Merchant profiles, applications, approval state
  offers/          # Merchant-specific price/condition/availability listings
  search/          # Product & part search, filters, sorting
  users/           # User accounts and roles
```

Each domain module follows the same layout: `*.module.ts`, `*.controller.ts`, `*.service.ts`, `dto/`, `schemas/` (Mongoose).

## Domain model

- **Product** — canonical identity for a device or spare part (one per real-world item, regardless of seller)
- **Offer** — a merchant's listing for a product: price, currency, condition (`new`/`used`/`refurbished`), availability, status
- **Merchant** — shop/workshop profile with approval status (`pending`/`approved`/`rejected`/`suspended`), separate from the owner `User`
- **Compatibility** — explicit part ↔ device-model link with evidence status (`confirmed`, `merchant_reported`, `community_reported`) — unverified reports are never presented as guaranteed fit

## Observability

Production telemetry (traces, errors, logs, metrics) can be sent to [NestJS Observe](https://observe.nestjs.com) via `npx @nestjs/observe link`. See `AGENTS.md` for details.

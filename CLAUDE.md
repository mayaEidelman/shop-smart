# Smart Shopping App

An Israeli shopping app that finds the lowest real price for a product or a whole grocery basket:
which store, which club or card, and when to buy. iOS, Android and web from one TypeScript codebase.

## What the app does

**Users:** Israeli families doing a weekly supermarket shop; people who belong to several consumer
clubs and credit cards (Hever, Mifal HaPais, Beyachad Bishvilcha, Visa Cal, Isracard…) and never know
which to use; shoppers who want to know if a "sale" is real.

**Core features**

1. **Product price comparison.** Search by name or scan a barcode. See the price at every nearby
   branch, sorted, with distance, unit price (per kg / liter) and the user's club discounts applied.
2. **Shopping lists.** Shared with family, synced, usable offline. Items can allow a substitute
   (same product, another brand) when it is cheaper.
3. **Cheapest basket (split basket).** For a whole list, find the cheapest plan across up to N stores.
   It accounts for delivery fees, minimum orders, free-delivery thresholds, and a cost per extra stop.
   The user chooses the candidate stores: nearby by default, plus stores they add (near work,
   "on my way"), minus stores they exclude, saved as sets. It shows the best plan next to the
   1-store and more-stores alternatives.
4. **Club wallet.** The user marks which clubs and cards they have (no card numbers). Every price
   includes the best combination of store + club + payment method, including discounted gift vouchers.
5. **Price history and fake-sale check.** Every promotion gets two checks: did the price rise before
   the sale (alert), and how does the sale price compare with the average and the lowest price over
   the last N months (1/3/6/12). It also shows the real discount vs. the lowest price in the 30 days
   before the sale.
6. **Price watch.** Track products, set target prices, get alerts when a price drops, and get
   "wait, a sale is likely soon" advice from seasonal patterns (needs ~1 year of history).
7. **Later:** send each part of a basket to the chain's online store (deep links first), and expand
   beyond groceries.

**What makes it different:** existing apps do one piece (FidApp: club benefits per store; Pricez/CHP:
grocery prices; Zap: electronics price history). This app combines them into one honest final price,
and adds the split basket with delivery costs, the fake-sale check and buy-or-wait advice.

**Main screens:** Home · Compare · Basket · Watch · Clubs (tab bar). Details in `docs/designs/`.

## Where things are

- `docs/PLAN.md` — the full product and technical plan (phases, architecture, data model, algorithms,
  API, risks). Read the relevant section before starting any feature.
- `docs/designs/` — screen designs as HTML (Hebrew, RTL). Open them for layout, copy, colors and
  spacing. See `docs/designs/README.md` for what each screen is.

## Platforms

The app ships on **three platforms from one codebase**:

| Platform | How it's built | Delivered as |
| --- | --- | --- |
| iOS (iPhone) | Expo / React Native, native rendering | App Store, via EAS Build |
| Android | Expo / React Native, native rendering | Google Play, via EAS Build |
| Web | Same Expo app, rendered with React Native Web | Static site on a CDN (`expo export --platform web`) |

- Every screen and feature must work on all three. Test each change on iOS, Android and web.
- Shared code is the default (target ~90%). Use platform files only where a platform truly differs:
  `Component.native.tsx` (iOS + Android), `Component.ios.tsx`, `Component.android.tsx`, `Component.web.tsx`.
- Native-only features need a web fallback: barcode scanning (camera on mobile; on web, type the
  barcode or use the webcam if available), push notifications (on web, email or browser notifications),
  location (ask permission on all three; allow typing a city or address).
- Web layout: full screen, not a phone-sized column. Below 900 px wide (phones, narrow windows) use
  the phone designs with the bottom tab bar; from 900 px (desktop, tablets) use a side navigation
  and multi-column layouts built from the same components. The same breakpoints apply to tablets on
  iOS and Android. Web URLs come from Expo Router routes, so each screen has a link.
- No WebView or iframe wrappers: the mobile apps never load the web site inside them.

## Code structure

pnpm + Turborepo monorepo. TypeScript code lives in `apps/` and `packages/`, Python in `services/`.

```
/
├── CLAUDE.md
├── package.json              root scripts (dev, build, test, lint) run through Turborepo
├── pnpm-workspace.yaml
├── turbo.json
├── docker-compose.yml        local Postgres (TimescaleDB + PostGIS) and Redis
├── .env.example              every environment variable, with a comment each (no real secrets)
│
├── apps/
│   ├── app/                  Expo app → iOS, Android, web
│   │   ├── app/              Expo Router routes (one file per screen; URL = file path)
│   │   │   ├── _layout.tsx           root layout: providers, RTL, fonts, i18n
│   │   │   ├── (tabs)/               tab bar screens
│   │   │   │   ├── _layout.tsx       tab bar: Home · Compare · Basket · Watch · Clubs
│   │   │   │   ├── index.tsx         Home
│   │   │   │   ├── compare.tsx       product search + barcode scan
│   │   │   │   ├── basket.tsx        shopping lists
│   │   │   │   ├── watch.tsx         price watch and alerts
│   │   │   │   └── clubs.tsx         club wallet
│   │   │   ├── product/[id].tsx      product price comparison
│   │   │   ├── product/[id]/history.tsx   price history + fake-sale check
│   │   │   ├── list/[id].tsx         one shopping list
│   │   │   ├── list/[id]/stores.tsx  store picker for the optimizer
│   │   │   ├── list/[id]/result.tsx  split-basket result
│   │   │   └── (auth)/               sign-in screens
│   │   ├── src/
│   │   │   ├── features/     code per feature: compare/, lists/, basket/, watch/, clubs/, auth/
│   │   │   │                 each holds its hooks (TanStack Query), screen parts and local state
│   │   │   ├── lib/          api client setup, storage, analytics, platform helpers
│   │   │   └── i18n/         he.json (default), en.json
│   │   ├── assets/           fonts (Rubik), icons, images
│   │   └── app.config.ts     Expo config (bundle ids, permissions, web settings)
│   │
│   └── api/                  TypeScript API (Fastify)
│       └── src/
│           ├── server.ts             app setup, plugins, error handling
│           ├── routes/v1/            one file per resource: products, lists, baskets, clubs, alerts, me
│           ├── services/             business logic called by routes (no HTTP code here)
│           ├── db/                   queries, migrations (SQL), connection
│           ├── cache/                Redis helpers and cache keys
│           └── clients/optimizer.ts  calls the Python optimizer service
│
├── packages/                 shared TypeScript, imported as @app/types, @app/core, @app/ui
│   ├── types/                zod schemas + inferred types for every API request and response
│   ├── core/                 pure functions, no I/O: money (agorot), unit prices, club-discount
│   │                         rules, fake-sale labels, Hebrew formatting. Fully unit-tested.
│   ├── ui/                   shared RTL components (Button, Card, PriceTag, StoreRow, TabBar…)
│   │                         and design tokens (colors, spacing, type) from docs/designs/
│   └── config/               shared tsconfig, ESLint and Prettier settings
│
├── services/                 Python (uv), each with its own pyproject.toml and tests/
│   ├── ingest/               hourly job: download price files (israeli-prices), save raw files,
│   │   └── src/ingest/       parse, diff, match products, write to Postgres, refresh caches
│   │       ├── fetch.py
│   │       ├── parse.py
│   │       ├── diff.py
│   │       ├── match.py      barcode match + name/unit matching for non-barcoded items
│   │       ├── promotions.py promotion rules → structured JSON
│   │       └── precompute.py cheapest-per-area tables, fake-sale flags, history stats
│   └── optimizer/            HTTP service (FastAPI) for the split-basket solver
│       └── src/optimizer/
│           ├── api.py        POST /optimize
│           ├── model.py      candidate stores, prices, fees, minimum orders
│           └── solve.py      subset enumeration + OR-Tools CP-SAT
│
└── docs/
    ├── PLAN.md               full product and technical plan
    └── designs/              screen designs (HTML) + README
```

Rules for the structure:
- The app only talks to `apps/api`. It never calls the database, the chains or the Python services.
- Shapes shared between app and API are defined once in `packages/types`; never duplicate them.
- Price and discount math lives in `packages/core` (TypeScript) or `services/` (Python), never inside
  screens or routes.
- New screens go in `apps/app/app/` as routes; their logic goes in `apps/app/src/features/<feature>/`.

## Key decisions (already made)

- **App:** Expo (React Native) + Expo Router + TypeScript, one codebase for iOS, Android and web
  (see Platforms). No WebView or iframe wrappers.
- **Monorepo:** pnpm + Turborepo (see Code structure).
- **Optimizer service:** Python with FastAPI, called by the API over HTTP inside the private network.
- **Data:** PostgreSQL + TimescaleDB (price history) + PostGIS (nearby stores), Redis cache.
- **Price data source:** the `israeli-prices` Python library (MIT license) for downloading and parsing
  the Food Law price files. Do NOT copy or depend on the OpenIsraeliSupermarkets scraper/parser:
  its license forbids commercial use without written permission.
- **Hosting:** in Israel (AWS il-central-1). Some chain portals block access from abroad.
- **Heavy work runs on the server**, never in the app: basket optimization, history stats, matching.

## Tech stack (use exactly these)

- Languages: TypeScript (strict mode) for apps/ and packages/; Python 3.13 for services/.
- App: Expo SDK 58, React Native 0.88, Expo Router, TanStack Query, Zustand.
- API: Node 22, Fastify, zod.
- Python: FastAPI (optimizer service), lxml, israeli-prices, OR-Tools, pytest. Manage with uv.
- Database: PostgreSQL 17 + TimescaleDB + PostGIS. Redis.
- Tooling: pnpm, Turborepo, ESLint, Prettier, Vitest (TS tests), Docker Compose for local dev.

Rules:
- Do not add a new framework, language or major dependency without asking me first.
- If a library in this list doesn't fit a task, explain why and propose an alternative before using it.

## Conventions

- Hebrew first, RTL from day one. All user-facing strings go through i18n, never hard-coded.
- Money: never use floats. Use integer agorot in TypeScript and `Decimal` in Python.
- Keep API responses small; hot reads come from precomputed tables or Redis.
- Store raw downloaded price files before parsing, so ingestion can be replayed.
- Never store credit card numbers. The wallet stores only which clubs and cards a user has.
- Tests for anything that touches prices, discounts or the optimizer.

## Current phase

Phase 1 — grocery price comparison MVP (see `docs/PLAN.md`, "Feature set by phase" and
"Inside phase 1"). Start with the "First two weeks" checklist at the end of the plan.

Open question: whether supermarket club prices (already in the chains' promotion files) and a basic
club wallet move into phase 1. Ask before building club features.

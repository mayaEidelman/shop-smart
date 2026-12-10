# Smart Shopping App — Full Product & Technical Plan

Last updated: Dec 9, 2026. Source: the plan doc in Claude, plus decisions made after it (marked "Update").

## Vision and scope

One app that tells an Israeli shopper where to buy, with which club or card, and when, so every purchase lands at the lowest real price. It ships on iOS, Android and web from one TypeScript codebase. Groceries come first, because their price data is public by law.

**Target users**

- Families doing a weekly supermarket shop (the first and largest segment).
- Members of several clubs and cards (Hever, Pais, Beyachad Bishvilcha, credit cards) who never know which one to use.
- Shoppers planning a large purchase (electronics, appliances) who want to know if a sale is real.

**Core value propositions**

1. **Cheapest basket**: compare a shopping list across chains, then split it across stores with delivery fees and minimum orders included.
2. **Right club at checkout**: your price with every club and card you hold, per product and per store.
3. **Honest price history**: flag fake sales where the price rose shortly before the discount.
4. **When to buy**: learn seasonal sale and coupon patterns and suggest waiting when a better price is likely soon.

**How it differs from existing apps**

| App | Covers | Missing |
| --- | --- | --- |
| FidApp | Club and card benefits per business | Product prices, price history |
| Pricez, CHP | Grocery prices, cheapest single basket, history (Pricez) | Split basket with delivery costs, clubs, ordering |
| Zap | Electronics prices, history graph, price alerts | Clubs, fake-sale flag, groceries |
| This app | All of the above in one product price | (new: split basket, club-adjusted price, fake-sale flag, seasonal prediction) |

**Out of scope for v1**: placing orders automatically on chain sites, non-food retail, desktop apps.

## Feature set by phase

Five phases, each shippable on its own. Each phase reuses the data the previous one collected, so value grows without rework.

**Phase 1 — Grocery price comparison (MVP)**

- Search products by name or barcode scan (camera on mobile).
- Price of one product across all nearby branches, sorted, with distance.
- Shopping lists: create, share with family, sync across devices, work offline.
- Cheapest single store for the whole list, within a radius the user sets.
- Price per unit (per kg / per liter) so pack sizes compare fairly.
- Price history chart per product (data collection starts on day one).

> Update (open decision): consider moving supermarket club prices (already in the chains' promotion files) and a basic club wallet into phase 1, so the comparison includes clubs from day one. Consumer clubs and credit cards stay in phase 3.

**Phase 2 — Split basket and delivery**

- Optimal split of a list across up to N stores (user chooses N, default 2).
- Store picker: add stores beyond the nearest ones (near work, on the way home, any online chain that delivers to the user), exclude stores, and save sets like "Home" or "Work week".
- Online mode: delivery fees, minimum order and free-delivery thresholds per chain and area.
- Physical mode: a cost per extra stop set by the user (default 15₪).
- Mixed mode: one online order plus one physical stop.
- Substitutes: allow an equivalent product (other brand, same size) when it saves money; the user approves each group.

**Phase 3 — Clubs and cards**

- Wallet: user marks which clubs and cards they hold (no card numbers stored).
- Chain club prices from the promotions files applied automatically when the user is a member.
- Consumer club benefits (Hever, Pais, Beyachad Bishvilcha) and credit card discounts added as rules per chain.
- Gift-card discounts (for example buying a 100₪ chain voucher for 85₪) counted in the final price.
- Every price shows the route: store + club + payment method.

**Phase 4 — Smart timing**

- Fake-sale alert when the price rose before a sale, plus how the sale price compares with the average and lowest price over the last N months.
- Lowest price in 90 days, and how today compares.
- Price-drop alerts with a target price (push and email).
- Seasonal prediction: "this product usually goes on sale before Pesach; wait 2 weeks".
- Coupon calendar for clubs that run recurring events.

**Phase 5 — Ordering and non-food**

- One tap to send each part of a split basket to the chain's site: deep links first, a browser extension that fills the cart second, partner APIs third.
- Expand beyond groceries: pharmacy, electronics, home goods, using retailer feeds or partnerships.

## Tech stack and architecture

One Expo (React Native) app builds iOS, Android and web from the same TypeScript code; one API serves it; Python services handle ingestion and optimization, where Python's data and solver libraries are strongest.

```
                ┌──────────── Expo app: one TypeScript codebase ────────────┐
                │        iOS          Android        Web (React Native Web)  │
                └──────────────────────────┬─────────────────────────────────┘
                                           │ HTTPS / JSON
  ┌──────────────────┐        ┌────────────▼─────────────┐        ┌──────────────────┐
  │ Optimizer        │◀───────│ API (TypeScript, Fastify)│───────▶│ Redis cache      │
  │ Python + OR-Tools│        │ search, prices, lists,   │        │ hot reads, area  │
  │ split-basket     │        │ auth; shared zod types   │        │ sets, results    │
  └──────────────────┘        └────────────┬─────────────┘        └──────────────────┘
                                           │
  ┌──────────────────┐        ┌────────────▼─────────────┐        ┌──────────────────┐
  │ Ingest (hourly)  │───────▶│ PostgreSQL               │◀───────│ Admin tool       │
  │ Python: fetch,   │        │ TimescaleDB: history     │        │ clubs, delivery  │
  │ parse, diff,     │        │ PostGIS: nearby stores   │        │ fees, matching   │
  │ match, precompute│        └──────────────────────────┘        └──────────────────┘
  └───────▲──────┬───┘
          │      └──────────▶ Object storage (S3 / R2): raw files kept for replay
  ┌───────┴──────────┐
  │ Chain price files│
  │ Food Law XML,    │
  │ ~20+ chains      │
  └──────────────────┘
```

The app never talks to the database or the chains directly: it calls the API, which answers hot reads from Redis and sends basket requests to the optimizer.

| Layer | Choice | Why |
| --- | --- | --- |
| App (iOS, Android, web) | Expo SDK 58, React Native 0.88, Expo Router, TypeScript | One codebase, native rendering (no WebView), file-based routes shared with web |
| App state and data | TanStack Query (persisted), Zustand for local state | Cached screens open instantly; offline lists |
| UI | Shared components, RTL from day one, FlashList for long lists | Hebrew-first, smooth scrolling |
| Native-only features | expo-camera (barcode), expo-notifications, expo-location | Platform files (`.native.tsx` / `.web.tsx`) only where needed |
| API | Node + Fastify (or Hono), zod schemas shared via a package | Fast, typed end to end |
| Ingest and optimizer | Python 3.13, lxml, OR-Tools CP-SAT; optimizer served with FastAPI | Best XML and optimization tooling |
| Database | PostgreSQL 17 + TimescaleDB + PostGIS | History at scale, geo queries |
| Cache and queues | Redis (cache), a job queue (BullMQ or Celery) | Hourly jobs, retries |
| Hosting | AWS il-central-1 (Tel Aviv), Docker, managed Postgres | Low latency for Israeli users; some chain portals block access from abroad |
| Builds and updates | EAS Build, EAS Update (over-the-air fixes), web on a CDN | One pipeline for all three platforms |
| Observability | Sentry (app + API), OpenTelemetry, uptime checks on ingest | Catch failures in chain files fast |

About 90% of the app's code is shared across iOS, Android and web; the rest is the camera, notifications and a few wider web layouts. If public product pages later need stronger SEO, add a Next.js site that reuses `packages/*`. The full folder structure is in `CLAUDE.md`.

## Data sources and ingestion

Grocery prices come free from the Food Law transparency files; everything else (delivery fees, club rules) is collected and maintained by the team.

| Source | What it gives | How we get it | Refresh |
| --- | --- | --- | --- |
| Food Law files (חוק קידום התחרות בענף המזון) | Stores, full price list and promotions, per branch | Download XML / gzip from each chain's publishing site | Hourly (chains must update within an hour) |
| Chain online stores | Online-only prices, delivery fees, minimum order, delivery areas | Manual entry plus a periodic check script | Weekly, and on change |
| Consumer clubs and credit cards | Discount rules per chain (percent, voucher price, cashback) | Manual entry from club sites and apps into an admin tool | Weekly |
| Users | Missing products, wrong prices, photos of shelf prices | In-app report button | Continuous |

> Update — download library: use **`israeli-prices`** (by RxRadar, **MIT license**, free for commercial use; keep its license notice). It gives one typed interface for 31 of the 32 chains on the government list and handles the different portals, logins and file formats. Do **not** use or copy the OpenIsraeliSupermarkets scraper/parser (`il-supermarket-scraper`, `il-supermarket-parser`): despite an "MIT" label on package indexes, the license file inside the package forbids commercial use without written permission from the author. Some chain sites block access from outside Israel, so run ingestion from Israel.

**Pipeline (runs every hour)**

1. **Fetch**: download each chain's files (via `israeli-prices`). Store raw files in object storage (S3/R2) for replay.
2. **Parse**: normalize into rows: store, barcode, name, price, unit, quantity.
3. **Diff**: write only prices that changed. Most rows don't change hourly, so this keeps the history table small.
4. **Promotions**: parse promotion rules (multi-buy, percent off, fixed price, club-only flag, start and end dates) into a structured rule format.
5. **Match**: link each chain item to a canonical product (see below).
6. **Precompute**: refresh the cheapest-price-per-product-per-area table and warm the cache for popular products.
7. **Monitor**: alert when a chain's file is missing, late or 30% smaller than usual.

**Product matching**

- Packaged goods: the barcode (GTIN) is shared across chains, so matching is exact.
- Internal codes (produce, deli, meat, store brands): match by normalized name + unit + quantity, with a reviewed mapping table. Start with the top 500 such items by sales; that covers most baskets.
- Equivalence groups ("milk 3% 1L, any brand") power substitutes in the optimizer; built by category rules, reviewed by hand.

## Data model

PostgreSQL holds everything; the price history table is a TimescaleDB hypertable (or monthly partitions) because it grows fastest. PostGIS handles "stores within X km".

| Table | Key columns | Notes |
| --- | --- | --- |
| chains | id, name, online_url, adapter_type | ~20+ rows |
| stores | id, chain_id, branch_code, name, city, location (PostGIS point), is_online | ~3,000 rows (estimate) |
| products | id, gtin, name_he, brand, category_id, unit_type, unit_qty | Canonical product, one per barcode |
| chain_items | chain_id, item_code, product_id, raw_name | Maps a chain's code to a canonical product |
| prices_current | store_id, product_id, price, unit_price, updated_at | One row per store × product; read path for comparisons |
| price_history | store_id, product_id, price, valid_from, valid_to | Change rows only (hypertable) |
| promotions | id, store_id, rule (JSONB), club_only, club_id, starts_at, ends_at | Multi-buy, percent, fixed price |
| promotion_items | promotion_id, product_id | Which products a promotion covers |
| delivery_rules | chain_id, area_id, fee, min_order, free_over, slots | Maintained by the team |
| clubs | id, name, type (chain / consumer / credit card) | Hever, Pais, Visa Cal, Shufersal club… |
| club_benefits | club_id, chain_id, kind, value, conditions (JSONB), valid_from, valid_to | Percent off, voucher discount, cashback |
| users | id, phone or email, home_location, settings | No payment data |
| user_clubs | user_id, club_id | The user's wallet |
| store_sets | id, user_id, name, store_ids, excluded_store_ids, on_my_way_store_ids | Saved candidate-store sets for the optimizer |
| lists, list_items | list_id, product_id or group_id, qty, allow_substitute | Shared lists via list_members |
| alerts | user_id, product_id, target_price, channel | Price-drop alerts |
| equivalence_groups | id, name, rule, product_ids | Substitutes for the optimizer |

All money is stored as integer agorot (or NUMERIC in SQL), never floating point.

**Size estimate**: ~3,000 stores × ~15,000 products in stock ≈ 45M rows in `prices_current` at most (in practice far fewer, since not every store stocks every product). History adds only changed rows, roughly 1–3M a day around promotions.

## Algorithms

All run on the server. The basket optimizer is the only heavy one, and it stays under ~200 ms because a user has a limited set of candidate stores.

### Split-basket optimizer

Inputs: list items i (with quantity and allowed substitutes), candidate stores s, the effective price p(i,s) after promotions and the user's clubs, a fixed cost f(s) per store used (delivery fee or cost of an extra stop), a minimum order m(s) for online stores, and the most stores the user allows, K.

Decision variables: x(i,s) = 1 if item i is bought at store s; y(s) = 1 if store s is used.

Minimize: sum over i,s of p(i,s) × q(i) × x(i,s) + sum over s of f(s) × y(s)

Subject to: every item bought exactly once (sum over s of x(i,s) = 1); an item only at a used store (x(i,s) ≤ y(s)); each used online store reaches its minimum (sum over i of p × q × x ≥ m(s) × y(s)); at most K stores (sum of y ≤ K). Free-delivery thresholds add one binary per store that switches the fee to zero above the threshold.

**Solving**: enumerate store subsets of size 1..K (with 8 stores and K = 3, that's 92 subsets). For each subset, assign each item to its cheapest store; if a minimum order fails, fix it with OR-Tools CP-SAT. Cache results by (list hash, area, clubs, store set, hour). Multi-buy promotions ("3 for 20₪") are added as extra options per store with their own quantity.

**Output**: the best plan plus alternatives ("1 store only: +23₪", "2 stores: best", "3 stores: saves another 4₪"), so the user sees the trade-off. When an online store is left out, say why (for example: below its minimum order).

**Choosing candidate stores**

The user decides which stores the optimizer may use; the nearest stores are only the default.

- **Auto (default)**: stores within the user's radius, plus every online chain that delivers to their address.
- **Added stores**: any branch the user picks on a map or by name, even far away (near work, a parent's home, a store on the commute). Each can be marked "on my way", which sets its extra-stop cost to 0.
- **Excluded stores**: stores the user never wants (too crowded, poor produce).
- **Saved sets**: named groups such as "Home" or "Work week", chosen in one tap before optimizing.
- **Wider search**: a "look further" switch that grows the radius (for example 5 → 15 km) and reports whether the extra distance would save money.
- **Travel cost by distance**: for physical stores the extra-stop cost can be a base amount plus a per-km amount, so a far store is used only when it saves enough.

**Keeping it fast with more stores**: when the candidate list is long, the server first prices the whole list at every candidate (one query) and keeps the 12 cheapest plus all stores the user added by hand, up to 20. Enumerating subsets stays small: 20 stores with K = 3 is 1,350 subsets, each a quick cheapest-store pass, well under 100 ms. Above 20 candidates or K > 3, the optimizer skips enumeration and solves the full model with CP-SAT directly.

### Club-adjusted price

For each (product, store), the price is the lowest of: the shelf price; each promotion the user qualifies for (general, or club-only when they hold that club); then apply basket-level benefits (a consumer club voucher at 15% off, a credit card discount) on the store's subtotal. Benefits that stack are applied in a fixed order: item promotions → club voucher → card cashback.

### Fake-sale detection

Every promotion gets two independent checks: did the price rise before the sale, and is the sale price actually good compared with the last N months? The app shows both, so a sale can be "inflated, but still the cheapest in 3 months".

**Check 1 — Price rise before the sale (alert)**

- Look at the 60 days before the sale starts.
- Flag a rise when the price just before the sale is higher than the median of the earlier part of that window by more than the category's normal movement.
- The threshold starts at 8% (a placeholder) and is tuned per category from real data: the 90th–95th percentile of 60-day price changes with no promotion.
- Output: the rise in ₪ and %, and the date it happened.

**Check 2 — Sale price vs the last N months (value)**

- N is chosen by the user: 1, 3 (default), 6 or 12 months.
- Average = time-weighted average price over N months (a price that held for 50 days counts more than one that held for 2 days).
- Minimum = the lowest price paid over N months, including earlier promotions.
- Also compute the lowest price in the 30 days before the sale (the EU Omnibus reference), used as the "real discount" figure.
- Club-only prices count only if the user holds that club.

**What the user sees**

| Price rose before sale? | Sale price vs last N months | Label | Example message |
| --- | --- | --- | --- |
| No | At or below the minimum | Great deal | Lowest price in 3 months |
| No | Below the average | Real discount | 12% below the 3-month average |
| Yes | At or below the minimum | Inflated, still a good deal | Price was raised 9% on 2 Nov before this sale, but it's still the lowest in 3 months |
| Yes | Below the average, above the minimum | Inflated, partial discount | Price was raised before this sale; 5% below the 3-month average, but it was 8₪ cheaper in September |
| Yes or no | Above the average | Not a real discount | The sale price is higher than the 3-month average |

Each message sits on a small history chart with the average and minimum drawn as reference lines. The product page also shows "claimed: 25% off · vs lowest in 30 days: 6% off", so users see the real saving even when no alert fires.

### Seasonal prediction

Start simple: for each product and category, the share of weeks with a promotion per week of the Hebrew calendar (holidays move in the Gregorian calendar, so align to Rosh Hashana, Pesach and so on). If the next 3 weeks historically hold a promotion with ≥ 60% frequency and an average discount ≥ 10%, suggest waiting. This needs at least one year of history, which is why collection starts in phase 1. A learned model (gradient boosting on calendar, chain and category features) comes later, only if the simple rule misses too often.

## API design and performance

A typed REST API (JSON, versioned under /v1) with shared zod schemas, so the app and the server cannot disagree on shapes. Every hot read is answered from precomputed tables or Redis.

| Endpoint | Purpose | Latency target (p95, server) |
| --- | --- | --- |
| GET /products/search?q=&barcode= | Search by Hebrew name (trigram + full-text) or barcode | 80 ms |
| GET /products/:id/prices?lat=&lng=&radius= | Prices at nearby stores, club-adjusted for the user | 100 ms |
| GET /products/:id/history?store=&months= | Price history series + fake-sale checks | 120 ms |
| POST /baskets/optimize | Body: list items, location, K, mode (online / physical / mixed), candidate stores (auto, added, excluded or a saved set) | 300 ms |
| GET/POST /lists, /lists/:id/items | Shopping lists, shared and synced | 80 ms |
| GET/PUT /me/clubs | The user's wallet of clubs and cards | 60 ms |
| GET/POST /me/store-sets | Saved candidate-store sets | 60 ms |
| GET/POST /alerts | Price watch and price-drop alerts | 60 ms |

**Keeping it fast**

- Hosting in Israel (AWS il-central-1 in Tel Aviv) cuts network round trips to ~10–20 ms.
- `prices_current` indexed on (product_id, store_id); stores near a point found with a PostGIS GiST index.
- Redis caches: product cards, nearby-store sets per area cell (geohash), optimizer results. Cache entries are invalidated by the hourly ingest.
- Responses are small: send only the 10 nearest stores by default; history is downsampled to one point per day.
- App side: TanStack Query with persisted cache, so repeat screens open instantly; optimistic updates on lists; FlashList for long lists; images through a CDN in WebP.
- Budget for the user: search results on screen in under 300 ms on 4G; basket optimization under 1 s including the network.

## Screens

Designs are in `docs/designs/` (HTML, Hebrew, RTL). Tab bar: Home · Compare · Basket · Watch · Clubs.

| Screen | Purpose |
| --- | --- |
| Home | Search, savings this month (basket vs clubs), this week's basket, price watch updates, club benefits now |
| Compare (product) | One product's price at nearby stores, club-adjusted, with a link to its history |
| Price history | Chart with average and minimum, fake-sale check, claimed vs real discount, price alert |
| Watch | New updates (price drops, inflated sales, wait advice) and all tracked products |
| Clubs (wallet) | Consumer clubs, chain clubs, credit cards; monthly savings from clubs |
| Shopping list | Shared list, barcode add, substitutes allowed per item |
| Store picker | Saved sets, delivery / in-store / mixed, added and excluded stores, look further, max stores |
| Basket result | Best plan by store, 1-store and 3-store alternatives, why an online store was left out |

## Roadmap and milestones

A usable grocery comparison ships in about 4 months; the split basket, clubs and smart timing follow within the first year. Each gate must pass before the next phase starts. Estimates assume 1–2 full-time developers.

| Phase | Months | Contents | Gate to next phase |
| --- | --- | --- | --- |
| 1 · Grocery MVP | 1–4 | Price comparison, lists, barcode, cheapest store, history collection starts | Beta live in one area |
| 2 · Split basket | 5–6 | Multi-store split, delivery fees, minimum orders, substitutes, store picker | Split beats one store in tests |
| 3 · Clubs | 7–9 | Club wallet, chain club prices, card discounts, gift vouchers | Club data verified |
| 4 · Smart timing | 10–12 | Fake-sale checks, price alerts, seasonal advice | About 1 year of price history |
| 5 · Ordering | 13+ | Deep links, cart extension, partner APIs, non-food | — |

Price history is collected from the first day of phase 1, so by phase 4 there is close to a year of data for fake-sale detection and seasonal advice.

**Inside phase 1 (months 1 to 4)**

1. Weeks 1–4: ingestion for 3 chains, database, product search API.
2. Weeks 5–8: app screens (search, product prices, lists), barcode scan, sign-in.
3. Weeks 9–12: all chains, cheapest single store, price history chart, web build.
4. Weeks 13–16: closed beta in one area, fixes, App Store and Google Play release.

## Business model, legal and risks

Keep the core comparison free; earn from referrals and a premium tier. Users of savings apps react badly to paywalls on the basic feature, as FidApp's reviews show.

**Revenue options (in order of fit)**

1. Affiliate fees from chains' online stores and delivery services when a basket is sent to them (phase 5).
2. Premium tier (~10–15₪/month): unlimited alerts, seasonal "wait or buy" advice, family sharing, monthly savings report.
3. Club and card partnerships: featured placement for clubs, clearly labeled as sponsored, never changing the ranking.
4. Aggregated, anonymized price-trend data for suppliers and media (needs a privacy review first).

**Legal**

- The Food Law files are published for public use; the chains' own sites and apps have terms of use. Read the terms before scraping any online store, and prefer partnerships for ordering.
- Libraries: only use dependencies whose licenses allow commercial use (see the update in "Data sources").
- Privacy: Israel's Privacy Protection Law (Amendment 13 in force since August 2025) applies to location, shopping lists and club memberships. Store minimal data, never card numbers, and publish a clear privacy policy.
- Accuracy: show the price's update time and a disclaimer that the shelf price wins.
- Club and trademark names: use names in text, no logos without permission.
- Not legal advice: have a lawyer review licenses, portal terms and privacy before launch.

**Risks**

| Risk | Impact | Mitigation |
| --- | --- | --- |
| A chain changes its file format or site | Missing prices for that chain | Library tested nightly, alerts on missing or small files, raw files kept for replay |
| Club benefits go stale | Wrong recommendations | Admin tool, valid-to dates, user "this is wrong" button, weekly review |
| Product matching errors for non-barcoded items | Wrong comparisons | Start with packaged goods; review top 500 internal items by hand |
| Online prices differ from branch files | User sees a price the site doesn't honor | Label online vs branch prices; check online prices for top products |
| Pricez or Zap copy the split basket | Lost differentiation | Move fast on clubs + split basket together; that combination is the moat |
| Ordering automation breaks site terms | Legal or blocking | Deep links and extension first; automated ordering only with partners |

## Open decisions and next steps

**Decisions to make before coding**

- [ ] App name and domain (Hebrew + English).
- [ ] Sign-in: phone number (SMS code), Google/Apple, or both.
- [ ] Supermarket club prices and a basic wallet in phase 1, or wait for phase 3.
- [ ] Hosting: AWS il-central-1 vs another provider with an Israeli region.
- [ ] Team: solo or with partners; which parts to hire for (mobile, data, design).
- [ ] First city or area for the beta (one dense area keeps product matching and delivery data small).

**First two weeks**

- [ ] Download a day of price files from 3 chains (Shufersal, Rami Levy, Victory) with `israeli-prices` and inspect them.
- [ ] Set up the monorepo: Expo app, API, ingest service, Postgres + TimescaleDB + PostGIS and Redis in Docker.
- [ ] Load one day of prices and build the "price of one product across nearby stores" query.
- [ ] Build the first screens from `docs/designs/`: Home, Compare, product prices, shopping list.
- [ ] Interview 10 shoppers about how they shop today and which clubs they hold.

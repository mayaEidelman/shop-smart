# Shop Smart

See `CLAUDE.md` for the product, decisions and conventions, `docs/PLAN.md` for the full plan,
and `docs/designs/` for the screens.

## Run

Requires Node 22.12+ and pnpm 10 (`corepack enable`, or `npx pnpm@10 …`).

```sh
pnpm install
pnpm web        # browser, http://localhost:8081
pnpm ios        # iOS simulator / Expo Go
pnpm android    # Android emulator / Expo Go
pnpm typecheck
pnpm test
pnpm lint
pnpm build      # static web site in apps/app/dist
```

In Expo Go the app switches to right-to-left after the first reload. Development and store
builds start in RTL (the `expo-localization` plugin in `apps/app/app.config.ts`).

## Screen sizes

One layout system for web, iPhone/Android phones and tablets (`packages/ui/src/layout.tsx`):

- Below 900 px wide: the phone designs with the bottom tab bar.
- From 900 px: a side navigation and multi-column pages filling the window (content up to 1200 px).

## Layout

| Path | What |
| --- | --- |
| `apps/app/app/` | Expo Router routes, one thin file per screen (URL = file path). |
| `apps/app/src/features/<feature>/` | Screens, hooks and parts for home, compare, lists, basket, watch, clubs. |
| `apps/app/src/features/shell/` | App shell (side / bottom navigation), page scaffold, loading and error states. |
| `apps/app/src/lib/api/client.ts` | The only API surface the screens use. Backed by sample data in `lib/api/mock` for now. |
| `apps/app/src/i18n/` | `he.json` (default) and `en.json`, plus formatting helpers. |
| `packages/core` | Money in integer agorot, unit prices, discount math, fake-sale labels (Vitest). |
| `packages/types` | zod schemas for every API request and response. |
| `packages/ui` | Theme tokens, layout helpers and shared RTL components. |
| `packages/config` | Shared tsconfig, ESLint and Prettier settings. |

## UI-only for now

There is no backend yet. All data is sample data held in memory and reset on reload.
Barcode scanning uses the camera on iOS and Android; on web you type the barcode number.
"New store set", "add store from map", "more stores" and "go shopping" are visible but not wired up.

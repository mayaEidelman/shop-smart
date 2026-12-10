/**
 * The app's API surface: one function per endpoint in docs/PLAN.md ("API design").
 * Today it is backed by in-memory sample data (./mock); replace these function bodies
 * with HTTP calls to apps/api when it exists. Every response is validated with the
 * shared zod schemas, so the mock and the real API satisfy the same contract.
 */
import {
  Agorot,
  BasketResult,
  HomeSummary,
  ListOverview,
  PriceHistory,
  ProductComparison,
  ProductSearch,
  ShoppingList,
  StoreSettings,
  Wallet,
  WatchList,
  type BasketPlan,
  type HistoryRange,
  type ListItem,
  type Store,
  type WalletGroup,
} from '@app/types';
import type { z } from 'zod';

import {
  MILK_SALE_START,
  WEEKLY_LIST_ID,
  homeProfile,
  itemFromProduct,
  milkOffers,
  milkSeries,
  nearbyStores,
  perks,
  products,
  seedLists,
  seedStoreSettings,
  seedWallet,
  seedWatch,
  stores,
  weeklyBasketResult,
} from './mock/data';
import { buildHistory, genericSeries } from './mock/history';

export { WEEKLY_LIST_ID };

const LATENCY_MS = 250;

/** In-memory "database". Lost on reload. */
const db = {
  watch: seedWatch(),
  wallet: seedWallet(),
  lists: seedLists(),
  storeSettings: seedStoreSettings(),
  alerts: new Map<string, number>(),
  nextId: 100,
};

export class NotFoundError extends Error {}

async function respond<S extends z.ZodType>(schema: S, data: unknown): Promise<z.infer<S>> {
  await new Promise((resolve) => setTimeout(resolve, LATENCY_MS));
  // parse() returns a fresh copy, so callers never hold references into db.
  return schema.parse(data);
}

function getProduct(productId: string) {
  const product = products[productId];
  if (!product) throw new NotFoundError(`Unknown product ${productId}`);
  return product;
}

function getListRecord(listId: string) {
  const list = db.lists.find((l) => l.id === listId);
  if (!list) throw new NotFoundError(`Unknown list ${listId}`);
  return list;
}

function updateList(listId: string, update: (items: ListItem[]) => ListItem[]) {
  const list = getListRecord(listId);
  db.lists = db.lists.map((l) => (l.id === listId ? { ...l, items: update(list.items) } : l));
}

function productSeries(productId: string) {
  if (productId === 'p-milk') return { series: milkSeries, saleStart: MILK_SALE_START };
  return { series: genericSeries(getProduct(productId).range.min) };
}

/** Product fields as the API returns them (without mock-only fields). */
function productDto(productId: string) {
  const { range: _range, byWeight: _byWeight, ...product } = getProduct(productId);
  return product;
}

// ── Home ─────────────────────────────────────────────────────────────

export function getHome() {
  return respond(HomeSummary, {
    ...homeProfile,
    unreadAlerts: db.watch.filter((w) => w.isNew).length,
    perks,
  });
}

// ── Products: GET /products/search, /products/:id/prices, /products/:id/history ──

export function searchProducts(input: { q?: string; barcode?: string }) {
  const q = input.q?.trim() ?? '';
  const matches = Object.values(products).filter((p) => {
    if (input.barcode) return p.barcode === input.barcode.trim();
    return q === '' || p.name.includes(q);
  });
  return respond(ProductSearch, {
    results: matches.map((p) => ({
      product: productDto(p.id),
      fromAgorot: p.range.min,
      storeCount: nearbyStores.length,
    })),
  });
}

export function getComparison(productId: string) {
  const product = getProduct(productId);
  const { min, max } = product.range;
  const offers =
    productId === 'p-milk'
      ? milkOffers.map((o) => ({
          store: o.store,
          priceAgorot: o.price,
          shelfPriceAgorot: o.shelf,
          note: o.note,
        }))
      : nearbyStores.map((store, i) => {
          const price = min + Math.round(((max - min) * i) / (nearbyStores.length - 1));
          return { store, priceAgorot: price, shelfPriceAgorot: price };
        });

  const { series, saleStart } = productSeries(productId);
  const history = buildHistory({
    product: productDto(productId),
    store: offers[0]!.store,
    series,
    range: '3m',
    saleStart,
  });
  const lowestInMonths = (['1y', '6m', '3m', '1m'] as const)
    .map((range) => ({
      range,
      h: buildHistory({ product: history.product, store: history.store, series, range }),
    }))
    .find(({ h }) => h.minAgorot === offers[0]!.priceAgorot);
  const months = { '1m': 1, '3m': 3, '6m': 6, '1y': 12 } as const;

  return respond(ProductComparison, {
    product: productDto(productId),
    radiusMeters: 5000,
    offers,
    lowestInMonths: lowestInMonths ? months[lowestInMonths.range] : undefined,
    history: {
      months: 3,
      averageAgorot: history.averageAgorot,
      minAgorot: history.minAgorot,
      sparkline: history.points.map((p) => p.priceAgorot),
    },
    isWatched: db.watch.some((w) => w.productId === productId),
    // The hourly ingest refreshed these prices about 20 minutes ago.
    updatedAt: new Date(Date.now() - 20 * 60_000).toISOString(),
  });
}

export function getHistory(productId: string, range: HistoryRange) {
  const { series, saleStart } = productSeries(productId);
  return respond(
    PriceHistory,
    buildHistory({
      product: productDto(productId),
      store: nearbyStores[0]!,
      series,
      range,
      saleStart,
      alertBelowAgorot: db.alerts.get(productId),
    }),
  );
}

// ── Lists: GET/POST /lists, /lists/:id/items ─────────────────────────

export function getLists() {
  return respond(ListOverview, {
    lists: db.lists.map(({ items, ...list }) => ({
      ...list,
      itemCount: items.length,
      preview: items.slice(0, 4).map((i) => i.name),
    })),
  });
}

export function getList(listId: string) {
  return respond(ShoppingList, getListRecord(listId));
}

export async function createList(input: { name: string }) {
  const id = `list-${db.nextId++}`;
  db.lists = [
    ...db.lists,
    { id, name: input.name, sharedWithFamily: false, members: [], items: [] },
  ];
  return getList(id);
}

export async function setListQuantity(input: { listId: string; itemId: string; quantity: number }) {
  updateList(input.listId, (items) =>
    input.quantity <= 0
      ? items.filter((item) => item.id !== input.itemId)
      : items.map((item) =>
          item.id === input.itemId ? { ...item, quantity: input.quantity } : item,
        ),
  );
  return getList(input.listId);
}

export async function addListItem(input: { listId: string; name: string }) {
  updateList(input.listId, (items) => [
    ...items,
    {
      id: `li-${db.nextId++}`,
      name: input.name,
      quantity: 1,
      unit: 'unit',
      substituteAllowed: false,
    },
  ]);
  return getList(input.listId);
}

export async function addProductToList(input: { listId: string; productId: string }) {
  getProduct(input.productId);
  updateList(input.listId, (items) => {
    const existing = items.find((item) => item.productId === input.productId);
    if (existing) {
      return items.map((item) =>
        item === existing ? { ...item, quantity: item.quantity + 1 } : item,
      );
    }
    return [...items, itemFromProduct(`li-${db.nextId++}`, input.productId, 1)];
  });
  return getList(input.listId);
}

// ── Clubs: GET/PUT /me/clubs ─────────────────────────────────────────

export function getWallet() {
  return respond(Wallet, db.wallet);
}

export async function toggleWalletEntry(input: { group: WalletGroup; id: string }) {
  db.wallet = {
    ...db.wallet,
    [input.group]: db.wallet[input.group].map((entry) =>
      entry.id === input.id ? { ...entry, active: !entry.active } : entry,
    ),
  };
  return getWallet();
}

// ── Watch and alerts: GET/POST /alerts ───────────────────────────────

export function getWatchList() {
  return respond(WatchList, { items: db.watch });
}

export async function toggleWatch(input: { productId: string }) {
  const product = getProduct(input.productId);
  if (db.watch.some((w) => w.productId === input.productId)) {
    db.watch = db.watch.filter((w) => w.productId !== input.productId);
  } else {
    db.watch = [
      ...db.watch,
      {
        id: `w-${db.nextId++}`,
        productId: product.id,
        productName: product.name,
        priceAgorot: product.range.min,
        signal: { type: 'stable' },
        isNew: false,
        reminderSet: false,
        sparkline: [product.range.min, product.range.min],
      },
    ];
  }
  return getWatchList();
}

export async function setWatchReminder(input: { id: string; reminderSet: boolean }) {
  db.watch = db.watch.map((w) =>
    w.id === input.id ? { ...w, reminderSet: input.reminderSet } : w,
  );
  return getWatchList();
}

export async function setPriceAlert(input: { productId: string; belowAgorot: number }) {
  db.alerts.set(input.productId, input.belowAgorot);
  return respond(Agorot, input.belowAgorot);
}

// ── Store sets: GET/POST /me/store-sets ──────────────────────────────

export function getStoreSettings() {
  return respond(StoreSettings, db.storeSettings);
}

export type StoreSettingsPatch = Partial<
  Pick<
    StoreSettings,
    'activeSetId' | 'mode' | 'searchFarther' | 'maxStores' | 'extraStopCostAgorot'
  >
>;

export async function updateStoreSettings(patch: StoreSettingsPatch) {
  db.storeSettings = { ...db.storeSettings, ...patch };
  return getStoreSettings();
}

export async function toggleStoreChoice(input: { storeId: string }) {
  const flip = (choices: StoreSettings['autoStores']) =>
    choices.map((c) => (c.store.id === input.storeId ? { ...c, selected: !c.selected } : c));
  db.storeSettings = {
    ...db.storeSettings,
    autoStores: flip(db.storeSettings.autoStores),
    addedStores: flip(db.storeSettings.addedStores),
  };
  return getStoreSettings();
}

// ── Basket optimizer: POST /baskets/optimize ─────────────────────────

/**
 * The weekly list returns the hand-written result from the designs. Other lists get a
 * rough stand-in so the screen has something to show; the real solver is services/optimizer.
 */
export function optimizeBasket(listId: string) {
  const list = getListRecord(listId);
  if (listId === WEEKLY_LIST_ID) return respond(BasketResult, weeklyBasketResult);

  const priceAt = (item: ListItem, share: number) => {
    const range = item.priceRange ?? { min: 1000, max: 1000 };
    return (range.min + Math.round(((range.max - range.min) * share) / 100)) * item.quantity;
  };
  const stop = (
    store: Store,
    onMyWay: boolean,
    items: ListItem[],
    share: (i: number) => number,
  ) => ({
    store,
    onMyWay,
    subtotalAgorot: items.reduce((sum, item, i) => sum + priceAt(item, share(i)), 0),
    items: items.map((i) => ({ name: i.name, quantity: i.quantity })),
  });
  const single = stop(stores.ramiLevyWork, true, list.items, () => 30);
  const near = list.items.filter((_, i) => i % 2 === 1);
  const far = list.items.filter((_, i) => i % 2 === 0);
  const split = [
    stop(stores.ramiLevyWork, true, far, () => 30),
    stop(stores.shufersalDeal, false, near, () => 0),
  ];
  const plans: BasketPlan[] = [
    { storeCount: 1, totalAgorot: single.subtotalAgorot, worthIt: true, stops: [single] },
  ];
  if (near.length > 0) {
    plans.push({
      storeCount: 2,
      totalAgorot: split.reduce((sum, s) => sum + s.subtotalAgorot, 0),
      worthIt: true,
      stops: split,
    });
  }
  return respond(BasketResult, {
    listId,
    listName: list.name,
    itemCount: list.items.length,
    recommendedStoreCount: plans.length,
    plans,
    excluded: [],
  });
}

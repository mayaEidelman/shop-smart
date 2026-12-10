import { z } from 'zod';

/** Integer agorot. Never a float. */
export const Agorot = z.number().int();
/** Calendar date, YYYY-MM-DD. */
export const IsoDate = z.iso.date();

// ── Stores and products ──────────────────────────────────────────────

export const Store = z.object({
  id: z.string(),
  chainName: z.string(),
  /** Branch name, or the user's own label for a store they added ("ליד העבודה"). */
  branch: z.string(),
  distanceMeters: z.number().int().nonnegative(),
  kind: z.enum(['physical', 'online']),
  deliveryFeeAgorot: Agorot.optional(),
  minOrderAgorot: Agorot.optional(),
});
export type Store = z.infer<typeof Store>;

export const Product = z.object({
  id: z.string(),
  name: z.string(),
  /** Package description, e.g. "קרטון 1 ליטר". */
  packageLabel: z.string(),
  barcode: z.string(),
  /** For unit prices: grams for 'kg', milliliters for 'l', items for 'unit'. */
  unitType: z.enum(['kg', 'l', 'unit']),
  unitQuantity: z.number().int().positive(),
});
export type Product = z.infer<typeof Product>;

export const ProductSearchResult = z.object({
  product: Product,
  /** Lowest price nearby for this user. */
  fromAgorot: Agorot,
  storeCount: z.number().int(),
});
export type ProductSearchResult = z.infer<typeof ProductSearchResult>;

export const ProductSearch = z.object({ results: z.array(ProductSearchResult) });
export type ProductSearch = z.infer<typeof ProductSearch>;

/** Why an offer has the price it has. Rendered through i18n by the app. */
export const OfferNote = z.discriminatedUnion('type', [
  z.object({ type: z.literal('multiBuy'), quantity: z.number().int(), totalAgorot: Agorot }),
  z.object({ type: z.literal('clubPercent'), clubName: z.string(), percent: z.number().int() }),
  z.object({ type: z.literal('clubPrice') }),
]);
export type OfferNote = z.infer<typeof OfferNote>;

export const StoreOffer = z.object({
  store: Store,
  /** Final unit price for this user, after promotions and their clubs. */
  priceAgorot: Agorot,
  /** Shelf price, shown struck through when it differs from priceAgorot. */
  shelfPriceAgorot: Agorot,
  note: OfferNote.optional(),
});
export type StoreOffer = z.infer<typeof StoreOffer>;

export const ProductComparison = z.object({
  product: Product,
  radiusMeters: z.number().int(),
  /** Sorted by price, cheapest first. */
  offers: z.array(StoreOffer).min(1),
  /** The cheapest offer has been the lowest price for this many months, if any. */
  lowestInMonths: z.number().int().optional(),
  history: z.object({
    months: z.number().int(),
    averageAgorot: Agorot,
    minAgorot: Agorot,
    /** Small trend line, oldest first. */
    sparkline: z.array(Agorot),
  }),
  isWatched: z.boolean(),
  /** When these prices were last refreshed from the chains' files. */
  updatedAt: z.iso.datetime(),
});
export type ProductComparison = z.infer<typeof ProductComparison>;

// ── Price history ────────────────────────────────────────────────────

export const HistoryRange = z.enum(['1m', '3m', '6m', '1y']);
export type HistoryRange = z.infer<typeof HistoryRange>;

export const PricePoint = z.object({ date: IsoDate, priceAgorot: Agorot });
export type PricePoint = z.infer<typeof PricePoint>;

export const PriceHistory = z.object({
  product: Product,
  store: Store,
  range: HistoryRange,
  /** One point per price change, oldest first. The last point holds until today. */
  points: z.array(PricePoint).min(1),
  endDate: IsoDate,
  /** Time-weighted average over the range. */
  averageAgorot: Agorot,
  /** Lowest price over the range, and the date it was first paid. */
  minAgorot: Agorot,
  minDate: IsoDate,
  /** The promotion running now, with the checks from docs/PLAN.md "Fake-sale detection". */
  sale: z
    .object({
      startDate: IsoDate,
      salePriceAgorot: Agorot,
      /** The price the chain presents as "regular" (just before the sale). */
      priceBeforeSaleAgorot: Agorot,
      /** EU Omnibus reference: lowest price in the 30 days before the sale. */
      lowest30DaysBeforeSaleAgorot: Agorot,
      /** Check 1: a rise in the 60 days before the sale beyond the category's normal movement. */
      rise: z.object({ date: IsoDate, fromAgorot: Agorot, toAgorot: Agorot }).optional(),
    })
    .optional(),
  alertBelowAgorot: Agorot.optional(),
  suggestedAlertAgorot: Agorot,
});
export type PriceHistory = z.infer<typeof PriceHistory>;

// ── Price watch ──────────────────────────────────────────────────────

export const WatchSignal = z.discriminatedUnion('type', [
  z.object({ type: z.literal('belowTarget'), targetAgorot: Agorot, storeName: z.string() }),
  z.object({
    type: z.literal('inflatedSale'),
    risePercent: z.number().int(),
    belowAveragePercent: z.number().int(),
  }),
  z.object({
    type: z.literal('waitForSale'),
    saleMonths: z.number().int(),
    ofMonths: z.number().int(),
    weeksUntilSale: z.number().int(),
  }),
  z.object({ type: z.literal('lowest'), months: z.number().int() }),
  z.object({ type: z.literal('target'), targetAgorot: Agorot }),
  z.object({ type: z.literal('stable') }),
]);
export type WatchSignal = z.infer<typeof WatchSignal>;

export const WatchItem = z.object({
  id: z.string(),
  productId: z.string(),
  productName: z.string(),
  priceAgorot: Agorot,
  signal: WatchSignal,
  /** Unseen update: shown at the top of the watch screen. */
  isNew: z.boolean(),
  reminderSet: z.boolean(),
  sparkline: z.array(Agorot),
});
export type WatchItem = z.infer<typeof WatchItem>;

export const WatchList = z.object({ items: z.array(WatchItem) });
export type WatchList = z.infer<typeof WatchList>;

// ── Wallet ───────────────────────────────────────────────────────────

export const WalletEntry = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string().optional(),
  active: z.boolean(),
  /** Number of supermarket perks currently available with this card. */
  perkCount: z.number().int().optional(),
});
export type WalletEntry = z.infer<typeof WalletEntry>;

export const WalletGroup = z.enum(['consumerClubs', 'chainClubs', 'cards']);
export type WalletGroup = z.infer<typeof WalletGroup>;

export const Wallet = z.object({
  monthSavingsAgorot: Agorot,
  consumerClubs: z.array(WalletEntry),
  chainClubs: z.array(WalletEntry),
  cards: z.array(WalletEntry),
});
export type Wallet = z.infer<typeof Wallet>;

export const ClubPerk = z.object({
  id: z.string(),
  source: z.string(),
  title: z.string(),
  detail: z.string(),
});
export type ClubPerk = z.infer<typeof ClubPerk>;

// ── Home ─────────────────────────────────────────────────────────────

export const HomeSummary = z.object({
  firstName: z.string(),
  /** 1–12 */
  savingsMonth: z.number().int().min(1).max(12),
  basketSavingsAgorot: Agorot,
  clubSavingsAgorot: Agorot,
  unreadAlerts: z.number().int(),
  perks: z.array(ClubPerk),
});
export type HomeSummary = z.infer<typeof HomeSummary>;

// ── Shopping list ────────────────────────────────────────────────────

export const ListMember = z.object({
  id: z.string(),
  name: z.string(),
  tone: z.enum(['green', 'orange', 'blue']),
});
export type ListMember = z.infer<typeof ListMember>;

export const ListItem = z.object({
  id: z.string(),
  productId: z.string().optional(),
  name: z.string(),
  quantity: z.number().int().positive(),
  unit: z.enum(['unit', 'kg']),
  substituteAllowed: z.boolean(),
  priceRange: z.object({ min: Agorot, max: Agorot }).optional(),
  warning: z.enum(['raisedBeforeSale']).optional(),
});
export type ListItem = z.infer<typeof ListItem>;

export const ShoppingList = z.object({
  id: z.string(),
  name: z.string(),
  sharedWithFamily: z.boolean(),
  members: z.array(ListMember),
  items: z.array(ListItem),
});
export type ShoppingList = z.infer<typeof ShoppingList>;

/** One row on the lists overview. */
export const ListSummary = ShoppingList.omit({ items: true }).extend({
  itemCount: z.number().int(),
  /** First few item names, for a preview line. */
  preview: z.array(z.string()),
});
export type ListSummary = z.infer<typeof ListSummary>;

export const ListOverview = z.object({ lists: z.array(ListSummary) });
export type ListOverview = z.infer<typeof ListOverview>;

// ── Store picker ─────────────────────────────────────────────────────

export const ShoppingMode = z.enum(['delivery', 'inStore', 'combined']);
export type ShoppingMode = z.infer<typeof ShoppingMode>;

export const StoreChoice = z.object({
  store: Store,
  selected: z.boolean(),
  /** On the user's regular route: no extra stop cost. */
  onMyWay: z.boolean(),
});
export type StoreChoice = z.infer<typeof StoreChoice>;

export const StoreSettings = z.object({
  sets: z.array(z.object({ id: z.string(), name: z.string() })),
  activeSetId: z.string(),
  mode: ShoppingMode,
  autoRadiusMeters: z.number().int(),
  autoStores: z.array(StoreChoice),
  moreAutoStores: z.number().int(),
  addedStores: z.array(StoreChoice),
  searchFarther: z.boolean(),
  fartherRadiusMeters: z.number().int(),
  fartherExtraSavingsAgorot: Agorot,
  maxStores: z.number().int().min(1).max(5),
  /** Physical mode: what one more stop costs the user (default 15 ₪). "On my way" stores cost 0. */
  extraStopCostAgorot: Agorot.nonnegative(),
});
export type StoreSettings = z.infer<typeof StoreSettings>;

// ── Basket optimizer result ──────────────────────────────────────────

export const BasketStop = z.object({
  store: Store,
  onMyWay: z.boolean(),
  clubName: z.string().optional(),
  subtotalAgorot: Agorot,
  items: z.array(z.object({ name: z.string(), quantity: z.number().int().positive() })),
});
export type BasketStop = z.infer<typeof BasketStop>;

export const BasketPlan = z.object({
  storeCount: z.number().int().positive(),
  totalAgorot: Agorot,
  /** False when the saving does not cover the cost of another stop. */
  worthIt: z.boolean(),
  stops: z.array(BasketStop),
});
export type BasketPlan = z.infer<typeof BasketPlan>;

export const BasketResult = z.object({
  listId: z.string(),
  listName: z.string(),
  itemCount: z.number().int(),
  recommendedStoreCount: z.number().int(),
  plans: z.array(BasketPlan).min(1),
  excluded: z.array(
    z.object({
      store: Store,
      reason: z.literal('belowMinimumOrder'),
      minOrderAgorot: Agorot,
      deliveryFeeAgorot: Agorot,
    }),
  ),
});
export type BasketResult = z.infer<typeof BasketResult>;

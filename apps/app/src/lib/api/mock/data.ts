/**
 * Sample data for the UI before there is a backend. Prices are integer agorot.
 * Store and product names are placeholders, not real prices.
 */
import type {
  BasketResult,
  ClubPerk,
  OfferNote,
  PricePoint,
  Product,
  ListItem,
  ShoppingList,
  Store,
  StoreSettings,
  Wallet,
  WatchItem,
} from '@app/types';

/** The mock backend's "today", so sample history always lines up. */
export const MOCK_TODAY = '2026-12-09';

export const stores = {
  ramiLevyGivatayim: {
    id: 's-rami-givatayim',
    chainName: 'רמי לוי',
    branch: 'גבעתיים',
    distanceMeters: 1200,
    kind: 'physical',
  },
  victoryRamatGan: {
    id: 's-victory-rg',
    chainName: 'ויקטורי',
    branch: 'רמת גן',
    distanceMeters: 2400,
    kind: 'physical',
  },
  shufersalDeal: {
    id: 's-shufersal-deal',
    chainName: 'שופרסל דיל',
    branch: 'גבעתיים',
    distanceMeters: 800,
    kind: 'physical',
  },
  yohananof: {
    id: 's-yohananof-rg',
    chainName: 'יוחננוף',
    branch: 'רמת גן',
    distanceMeters: 3100,
    kind: 'physical',
  },
  ramiLevyWork: {
    id: 's-rami-work',
    chainName: 'רמי לוי',
    branch: 'ליד העבודה',
    distanceMeters: 9000,
    kind: 'physical',
  },
  shufersalOnline: {
    id: 's-shufersal-online',
    chainName: 'שופרסל אונליין',
    branch: '',
    distanceMeters: 0,
    kind: 'online',
    deliveryFeeAgorot: 2990,
    minOrderAgorot: 25000,
  },
  megaBaIr: {
    id: 's-mega-givatayim',
    chainName: 'מגה בעיר',
    branch: 'גבעתיים',
    distanceMeters: 1500,
    kind: 'physical',
  },
} satisfies Record<string, Store>;

/** Nearby physical stores used for product comparisons, nearest radius first. */
export const nearbyStores: Store[] = [
  stores.ramiLevyGivatayim,
  stores.victoryRamatGan,
  stores.shufersalDeal,
  stores.yohananof,
];

type MockProduct = Product & {
  /** Sold by weight: list quantities are kilograms. */
  byWeight: boolean;
  /** Cheapest and dearest nearby price. */
  range: { min: number; max: number };
};

const product = (
  id: string,
  name: string,
  packageLabel: string,
  barcode: string,
  unitType: Product['unitType'],
  unitQuantity: number,
  range: { min: number; max: number },
  byWeight = false,
): MockProduct => ({ id, name, packageLabel, barcode, unitType, unitQuantity, range, byWeight });

export const products: Record<string, MockProduct> = Object.fromEntries(
  [
    product('p-milk', 'חלב תנובה 3% שומן', 'קרטון 1 ליטר', '7290004131074', 'l', 1000, {
      min: 620,
      max: 712,
    }),
    product('p-milk-2l', 'חלב תנובה 3% שומן 2 ליטר', 'בקבוק 2 ליטר', '7290004131081', 'l', 2000, {
      min: 1190,
      max: 1390,
    }),
    product('p-eggs', 'ביצים L תבנית 12', 'תבנית 12 ביצים', '7290000000012', 'unit', 12, {
      min: 1290,
      max: 1450,
    }),
    product(
      'p-tomato',
      'עגבניות',
      'לפי משקל',
      '2000000000017',
      'kg',
      1000,
      { min: 590, max: 890 },
      true,
    ),
    product('p-cheese', 'גבינה צהובה 28% 200 ג׳', 'אריזה 200 ג׳', '7290000000203', 'kg', 200, {
      min: 1490,
      max: 1890,
    }),
    product('p-rice', 'אורז פרסי 1 ק״ג', 'שקית 1 ק״ג', '7290000000104', 'kg', 1000, {
      min: 890,
      max: 1290,
    }),
    product('p-oil', 'שמן קנולה 1 ל׳', 'בקבוק 1 ליטר', '7290000000302', 'l', 1000, {
      min: 890,
      max: 1190,
    }),
    product('p-tp', 'נייר טואלט 32 גלילים', 'מארז 32 גלילים', '7290000000401', 'unit', 32, {
      min: 3990,
      max: 5490,
    }),
    product('p-coffee', 'קפה עלית טורקי 200 ג׳', 'אריזה 200 ג׳', '7290000000500', 'kg', 200, {
      min: 1790,
      max: 2190,
    }),
    product('p-diapers', 'חיתולים האגיס מידה 4', 'מארז 64 יחידות', '7290000000609', 'unit', 64, {
      min: 6490,
      max: 7490,
    }),
    product('p-hummus', 'חומוס צבר 400 ג׳', 'גביע 400 ג׳', '7290000000708', 'kg', 400, {
      min: 790,
      max: 1090,
    }),
    product('p-bread', 'לחם אחיד פרוס', 'כיכר 750 ג׳', '7290000000807', 'kg', 750, {
      min: 860,
      max: 860,
    }),
    product('p-pita', 'פיתות 10 יחידות', 'שקית 10 יחידות', '7290000000906', 'unit', 10, {
      min: 990,
      max: 1290,
    }),
  ].map((p) => [p.id, p]),
);

export const DEFAULT_PRODUCT_ID = 'p-milk';

/** Hand-written offers for the milk example; other products get generated offers. */
export const milkOffers: { store: Store; price: number; shelf: number; note?: OfferNote }[] = [
  {
    store: stores.ramiLevyGivatayim,
    price: 620,
    shelf: 690,
    note: { type: 'multiBuy', quantity: 2, totalAgorot: 1240 },
  },
  {
    store: stores.victoryRamatGan,
    price: 654,
    shelf: 689,
    note: { type: 'clubPercent', clubName: 'חבר', percent: 5 },
  },
  { store: stores.shufersalDeal, price: 690, shelf: 750, note: { type: 'clubPrice' } },
  { store: stores.yohananof, price: 712, shelf: 712 },
];

/** Price changes at the cheapest store, oldest first. */
export const milkSeries: PricePoint[] = [
  { date: '2025-12-01', priceAgorot: 600 },
  { date: '2026-03-01', priceAgorot: 670 },
  { date: '2026-06-15', priceAgorot: 690 },
  { date: '2026-09-24', priceAgorot: 650 },
  { date: '2026-10-04', priceAgorot: 690 },
  { date: '2026-11-02', priceAgorot: 760 },
  { date: '2026-11-16', priceAgorot: 620 },
];
export const MILK_SALE_START = '2026-11-16';

export const homeProfile = {
  firstName: 'דנה',
  savingsMonth: 12,
  basketSavingsAgorot: 4400,
  clubSavingsAgorot: 14200,
};

export const perks: ClubPerk[] = [
  {
    id: 'perk-1',
    source: 'חבר',
    title: 'תו שופרסל 100 ₪ ב-85 ₪',
    detail: 'חוסך 15% על הסל בשופרסל',
  },
  { id: 'perk-2', source: 'ויזה כאל', title: '10% הנחה ביוחננוף', detail: 'בתוקף עד 31.12' },
];

export function seedWatch(): WatchItem[] {
  return [
    {
      id: 'w-coffee',
      productId: 'p-coffee',
      productName: 'קפה עלית טורקי 200 ג׳',
      priceAgorot: 1790,
      signal: { type: 'belowTarget', targetAgorot: 1850, storeName: 'יוחננוף רמת גן' },
      isNew: true,
      reminderSet: false,
      sparkline: [2090, 2090, 1990, 1990, 1790],
    },
    {
      id: 'w-oil',
      productId: 'p-oil',
      productName: 'שמן קנולה 1 ל׳',
      priceAgorot: 890,
      signal: { type: 'inflatedSale', risePercent: 12, belowAveragePercent: 4 },
      isNew: true,
      reminderSet: false,
      sparkline: [930, 930, 1040, 1040, 890],
    },
    {
      id: 'w-diapers',
      productId: 'p-diapers',
      productName: 'חיתולים האגיס מידה 4',
      priceAgorot: 6490,
      signal: { type: 'waitForSale', saleMonths: 3, ofMonths: 4, weeksUntilSale: 2 },
      isNew: true,
      reminderSet: false,
      sparkline: [6490, 5490, 6490, 5490, 6490],
    },
    {
      id: 'w-milk',
      productId: 'p-milk',
      productName: 'חלב תנובה 3%',
      priceAgorot: 620,
      signal: { type: 'lowest', months: 6 },
      isNew: false,
      reminderSet: false,
      sparkline: [690, 690, 760, 760, 620, 620],
    },
    {
      id: 'w-cheese',
      productId: 'p-cheese',
      productName: 'גבינה צהובה 28%',
      priceAgorot: 1490,
      signal: { type: 'target', targetAgorot: 1390 },
      isNew: false,
      reminderSet: false,
      sparkline: [1450, 1450, 1520, 1520, 1490, 1490],
    },
    {
      id: 'w-tp',
      productId: 'p-tp',
      productName: 'נייר טואלט 32 גלילים',
      priceAgorot: 3990,
      signal: { type: 'stable' },
      isNew: false,
      reminderSet: false,
      sparkline: [3990, 3990],
    },
  ];
}

export function seedWallet(): Wallet {
  return {
    monthSavingsAgorot: 14200,
    consumerClubs: [
      { id: 'c-hever', name: 'חבר', description: 'תווי קנייה בהנחה ברשתות', active: true },
      {
        id: 'c-pais',
        name: 'מנויי מפעל הפיס',
        description: 'שוברים והטבות מסובסדות',
        active: true,
      },
      { id: 'c-histadrut', name: 'ביחד בשבילך', description: 'לחברי ההסתדרות', active: false },
    ],
    chainClubs: [
      { id: 'ch-shufersal', name: 'שופרסל', active: true },
      { id: 'ch-victory', name: 'ויקטורי', active: true },
      { id: 'ch-yohananof', name: 'יוחננוף', active: true },
      { id: 'ch-osher-ad', name: 'אושר עד', active: false },
      { id: 'ch-tiv-taam', name: 'טיב טעם', active: false },
    ],
    cards: [
      { id: 'card-cal', name: 'ויזה כאל', active: true, perkCount: 3 },
      { id: 'card-isracard', name: 'ישראכרט', active: false, perkCount: 2 },
    ],
  };
}

/** Builds a list item from a sample product. */
export function itemFromProduct(
  id: string,
  productId: string,
  quantity: number,
  extra: { substituteAllowed?: boolean; warning?: 'raisedBeforeSale'; name?: string } = {},
): ListItem {
  const p = products[productId]!;
  return {
    id,
    productId,
    name: extra.name ?? p.name,
    quantity,
    unit: p.byWeight ? 'kg' : 'unit',
    substituteAllowed: extra.substituteAllowed ?? false,
    priceRange: p.range,
    ...(extra.warning ? { warning: extra.warning } : {}),
  };
}

export const WEEKLY_LIST_ID = 'list-weekly';

export function seedLists(): ShoppingList[] {
  return [
    {
      id: WEEKLY_LIST_ID,
      name: 'קניות שבועיות',
      sharedWithFamily: true,
      members: [
        { id: 'u-dana', name: 'דנה', tone: 'green' },
        { id: 'u-yoav', name: 'יואב', tone: 'orange' },
      ],
      items: [
        itemFromProduct('li-1', 'p-milk', 2, {
          substituteAllowed: true,
          name: 'חלב תנובה 3% 1 ל׳',
        }),
        itemFromProduct('li-2', 'p-eggs', 1),
        itemFromProduct('li-3', 'p-tomato', 1),
        itemFromProduct('li-4', 'p-cheese', 1),
        itemFromProduct('li-5', 'p-rice', 2, { substituteAllowed: true }),
        itemFromProduct('li-6', 'p-oil', 1, { warning: 'raisedBeforeSale' }),
        itemFromProduct('li-7', 'p-tp', 1),
      ],
    },
    {
      id: 'list-shabbat',
      name: 'קניות לשבת',
      sharedWithFamily: false,
      members: [],
      items: [
        itemFromProduct('li-8', 'p-hummus', 2),
        itemFromProduct('li-9', 'p-pita', 1),
        itemFromProduct('li-10', 'p-tomato', 2),
      ],
    },
  ];
}

export function seedStoreSettings(): StoreSettings {
  return {
    sets: [
      { id: 'set-home', name: 'בית' },
      { id: 'set-work', name: 'שבוע עבודה' },
    ],
    activeSetId: 'set-home',
    mode: 'combined',
    autoRadiusMeters: 5000,
    autoStores: [
      { store: stores.shufersalDeal, selected: true, onMyWay: false },
      { store: stores.victoryRamatGan, selected: true, onMyWay: false },
    ],
    moreAutoStores: 6,
    addedStores: [
      { store: stores.ramiLevyWork, selected: true, onMyWay: true },
      { store: stores.shufersalOnline, selected: true, onMyWay: false },
      { store: stores.megaBaIr, selected: false, onMyWay: false },
    ],
    searchFarther: false,
    fartherRadiusMeters: 15000,
    fartherExtraSavingsAgorot: 900,
    maxStores: 2,
    extraStopCostAgorot: 1500,
  };
}

/** A fixed optimizer result for the sample list. The real one comes from the server. */
export const weeklyBasketResult: BasketResult = {
  listId: WEEKLY_LIST_ID,
  listName: 'קניות שבועיות',
  itemCount: 7,
  recommendedStoreCount: 2,
  plans: [
    {
      storeCount: 1,
      totalAgorot: 12140,
      worthIt: true,
      stops: [
        {
          store: stores.ramiLevyWork,
          onMyWay: true,
          subtotalAgorot: 12140,
          items: [
            { name: 'חלב 3%', quantity: 2 },
            { name: 'ביצים L', quantity: 1 },
            { name: 'עגבניות 1 ק״ג', quantity: 1 },
            { name: 'גבינה צהובה 28%', quantity: 1 },
            { name: 'אורז פרסי', quantity: 2 },
            { name: 'שמן קנולה', quantity: 1 },
            { name: 'נייר טואלט 32', quantity: 1 },
          ],
        },
      ],
    },
    {
      storeCount: 2,
      totalAgorot: 11370,
      worthIt: true,
      stops: [
        {
          store: stores.ramiLevyWork,
          onMyWay: true,
          subtotalAgorot: 8300,
          items: [
            { name: 'חלב 3%', quantity: 2 },
            { name: 'ביצים L', quantity: 1 },
            { name: 'אורז פרסי', quantity: 2 },
            { name: 'נייר טואלט 32', quantity: 1 },
          ],
        },
        {
          store: stores.shufersalDeal,
          onMyWay: false,
          clubName: 'שופרסל',
          subtotalAgorot: 3070,
          items: [
            { name: 'עגבניות 1 ק״ג', quantity: 1 },
            { name: 'גבינה צהובה 28%', quantity: 1 },
            { name: 'שמן קנולה', quantity: 1 },
          ],
        },
      ],
    },
    {
      storeCount: 3,
      totalAgorot: 11210,
      worthIt: false,
      stops: [
        {
          store: stores.ramiLevyWork,
          onMyWay: true,
          subtotalAgorot: 7300,
          items: [
            { name: 'חלב 3%', quantity: 2 },
            { name: 'אורז פרסי', quantity: 2 },
            { name: 'נייר טואלט 32', quantity: 1 },
          ],
        },
        {
          store: stores.shufersalDeal,
          onMyWay: false,
          clubName: 'שופרסל',
          subtotalAgorot: 2900,
          items: [
            { name: 'עגבניות 1 ק״ג', quantity: 1 },
            { name: 'גבינה צהובה 28%', quantity: 1 },
            { name: 'שמן קנולה', quantity: 1 },
          ],
        },
        {
          store: stores.victoryRamatGan,
          onMyWay: false,
          clubName: 'ויקטורי',
          subtotalAgorot: 1010,
          items: [{ name: 'ביצים L', quantity: 1 }],
        },
      ],
    },
  ],
  excluded: [
    {
      store: stores.shufersalOnline,
      reason: 'belowMinimumOrder',
      minOrderAgorot: 25000,
      deliveryFeeAgorot: 2990,
    },
  ],
};

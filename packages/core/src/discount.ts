import { assertAgorot, type Agorot } from './money';

/**
 * Whole-percent discount going from one price to a lower one, rounded half up.
 * 760 → 620 is 18%. Returns 0 when the price did not go down.
 */
export function discountPercent(from: Agorot, to: Agorot): number {
  assertAgorot(from);
  assertAgorot(to);
  if (from <= 0 || to >= from) return 0;
  // Integer math: round((from - to) / from * 100) without floats on money.
  return Math.floor(((from - to) * 200 + from) / (2 * from));
}

/**
 * Whole-percent change from one price to another, rounded half away from zero.
 * 690 → 760 is +10, 760 → 690 is -9.
 */
export function percentChange(from: Agorot, to: Agorot): number {
  assertAgorot(from);
  assertAgorot(to);
  if (from <= 0) return 0;
  const diff = to - from;
  const magnitude = Math.floor((Math.abs(diff) * 200 + from) / (2 * from));
  return diff < 0 ? -magnitude : magnitude;
}

export type SaleCheck = {
  /** What the chain claims: regular price before the sale vs. sale price. */
  declaredPercent: number;
  /** Against the lowest price in the 30 days before the sale. */
  realPercent: number;
  /** True when the price was raised shortly before the sale started. */
  inflatedBeforeSale: boolean;
};

/**
 * Compares a sale price with the price the chain shows as "regular" and with the
 * lowest price in the 30 days before the sale.
 */
export function checkSale(input: {
  salePrice: Agorot;
  priceBeforeSale: Agorot;
  lowest30DaysBeforeSale: Agorot;
}): SaleCheck {
  const { salePrice, priceBeforeSale, lowest30DaysBeforeSale } = input;
  return {
    declaredPercent: discountPercent(priceBeforeSale, salePrice),
    realPercent: discountPercent(lowest30DaysBeforeSale, salePrice),
    inflatedBeforeSale: priceBeforeSale > lowest30DaysBeforeSale,
  };
}

import { discountPercent } from './discount';
import { assertAgorot, type Agorot } from './money';

/**
 * The five outcomes of the fake-sale check (docs/PLAN.md, "Fake-sale detection").
 *
 * | Rose before sale? | Sale price vs last N months | Label             |
 * | No                | at or below the minimum     | greatDeal         |
 * | No                | below the average           | realDiscount      |
 * | Yes               | at or below the minimum     | inflatedStillGood |
 * | Yes               | below average, above min    | inflatedPartial   |
 * | Yes or no         | at or above the average     | notRealDiscount   |
 */
export type SaleLabel =
  'greatDeal' | 'realDiscount' | 'inflatedStillGood' | 'inflatedPartial' | 'notRealDiscount';

export type SaleVerdict = {
  label: SaleLabel;
  /** Whole percent below the N-month average (0 when not below). */
  belowAveragePercent: number;
  /** How much cheaper the N-month minimum was than the sale price (0 when the sale is the minimum). */
  aboveMinimumAgorot: Agorot;
};

export function saleVerdict(input: {
  salePrice: Agorot;
  /** Time-weighted average over the chosen N months. */
  average: Agorot;
  /** Lowest price over the chosen N months, earlier promotions included. */
  minimum: Agorot;
  /** Result of check 1: the price rose shortly before the sale. */
  roseBeforeSale: boolean;
}): SaleVerdict {
  const { salePrice, average, minimum, roseBeforeSale } = input;
  [salePrice, average, minimum].forEach(assertAgorot);

  let label: SaleLabel;
  if (salePrice <= minimum) {
    label = roseBeforeSale ? 'inflatedStillGood' : 'greatDeal';
  } else if (salePrice < average) {
    label = roseBeforeSale ? 'inflatedPartial' : 'realDiscount';
  } else {
    label = 'notRealDiscount';
  }

  return {
    label,
    belowAveragePercent: discountPercent(average, salePrice),
    aboveMinimumAgorot: Math.max(0, salePrice - minimum),
  };
}

/** Labels that should raise the "price was raised before this sale" alert. */
export function isInflated(label: SaleLabel): boolean {
  return label === 'inflatedStillGood' || label === 'inflatedPartial';
}

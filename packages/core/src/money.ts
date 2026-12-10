/**
 * Money is always an integer number of agorot (100 agorot = 1 ₪). Never a float.
 * Convert to a display string only at the edge, with formatAgorot.
 */
export type Agorot = number;

export function isAgorot(value: number): value is Agorot {
  return Number.isSafeInteger(value);
}

export function assertAgorot(value: number): Agorot {
  if (!isAgorot(value)) {
    throw new TypeError(`Expected an integer amount of agorot, got ${value}`);
  }
  return value;
}

export function sumAgorot(amounts: readonly Agorot[]): Agorot {
  return amounts.reduce((total, amount) => total + assertAgorot(amount), 0);
}

export type FormatAgorotOptions = {
  /** 'always' → "186.00", 'auto' → "186" when there are no agorot. Default 'always'. */
  decimals?: 'always' | 'auto';
};

/** Formats agorot as a shekel amount without the currency sign: 620 → "6.20", 123450 → "1,234.50". */
export function formatAgorot(agorot: Agorot, options: FormatAgorotOptions = {}): string {
  const value = assertAgorot(agorot);
  const sign = value < 0 ? '-' : '';
  const abs = Math.abs(value);
  const shekels = Math.floor(abs / 100);
  const rest = abs % 100;
  const shekelsText = shekels.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  if (options.decimals === 'auto' && rest === 0) {
    return sign + shekelsText;
  }
  return `${sign}${shekelsText}.${rest.toString().padStart(2, '0')}`;
}

export type PriceRange = { min: Agorot; max: Agorot };

export function priceRange(prices: readonly Agorot[]): PriceRange | null {
  if (prices.length === 0) return null;
  let min = assertAgorot(prices[0]!);
  let max = min;
  for (const price of prices) {
    assertAgorot(price);
    if (price < min) min = price;
    if (price > max) max = price;
  }
  return { min, max };
}

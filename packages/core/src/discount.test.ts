import { describe, expect, it } from 'vitest';

import { checkSale, discountPercent, percentChange } from './discount';

describe('discountPercent', () => {
  it('rounds to whole percent', () => {
    expect(discountPercent(760, 620)).toBe(18); // 18.42%
    expect(discountPercent(690, 620)).toBe(10); // 10.14%
  });

  it('rounds half up', () => {
    expect(discountPercent(200, 199)).toBe(1); // 0.5%
    expect(discountPercent(1000, 995)).toBe(1); // 0.5%
  });

  it('is 0 when the price did not go down', () => {
    expect(discountPercent(620, 620)).toBe(0);
    expect(discountPercent(620, 700)).toBe(0);
    expect(discountPercent(0, 0)).toBe(0);
  });
});

describe('percentChange', () => {
  it('is positive for a rise and negative for a drop', () => {
    expect(percentChange(690, 760)).toBe(10);
    expect(percentChange(760, 690)).toBe(-9);
    expect(percentChange(500, 500)).toBe(0);
  });
});

describe('checkSale', () => {
  it('flags a price raised before the sale and computes the real discount', () => {
    expect(
      checkSale({ salePrice: 620, priceBeforeSale: 760, lowest30DaysBeforeSale: 690 }),
    ).toEqual({ declaredPercent: 18, realPercent: 10, inflatedBeforeSale: true });
  });

  it('declared and real discount match for an honest sale', () => {
    expect(
      checkSale({ salePrice: 900, priceBeforeSale: 1000, lowest30DaysBeforeSale: 1000 }),
    ).toEqual({ declaredPercent: 10, realPercent: 10, inflatedBeforeSale: false });
  });
});

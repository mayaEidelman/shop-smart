import { describe, expect, it } from 'vitest';

import { isInflated, saleVerdict } from './saleLabel';

const base = { average: 700, minimum: 620 };

describe('saleVerdict — the five rows of the plan table', () => {
  it('no rise, at the minimum → greatDeal', () => {
    expect(saleVerdict({ ...base, salePrice: 620, roseBeforeSale: false }).label).toBe('greatDeal');
  });

  it('no rise, below the minimum (new low) → greatDeal', () => {
    expect(saleVerdict({ ...base, salePrice: 600, roseBeforeSale: false }).label).toBe('greatDeal');
  });

  it('no rise, below average and above minimum → realDiscount', () => {
    const v = saleVerdict({ ...base, salePrice: 616 + 30, roseBeforeSale: false });
    expect(v.label).toBe('realDiscount');
    expect(v.belowAveragePercent).toBe(8); // 646 vs 700 = 7.7%
    expect(v.aboveMinimumAgorot).toBe(26);
  });

  it('rise, at the minimum → inflatedStillGood', () => {
    expect(saleVerdict({ ...base, salePrice: 620, roseBeforeSale: true }).label).toBe(
      'inflatedStillGood',
    );
  });

  it('rise, below average and above minimum → inflatedPartial', () => {
    expect(saleVerdict({ ...base, salePrice: 650, roseBeforeSale: true }).label).toBe(
      'inflatedPartial',
    );
  });

  it('above the average → notRealDiscount, with or without a rise', () => {
    expect(saleVerdict({ ...base, salePrice: 720, roseBeforeSale: false }).label).toBe(
      'notRealDiscount',
    );
    expect(saleVerdict({ ...base, salePrice: 720, roseBeforeSale: true }).label).toBe(
      'notRealDiscount',
    );
  });

  it('exactly at the average is not a real discount', () => {
    const v = saleVerdict({ ...base, salePrice: 700, roseBeforeSale: false });
    expect(v.label).toBe('notRealDiscount');
    expect(v.belowAveragePercent).toBe(0);
  });

  it('flat history: sale equal to average and minimum counts as the minimum', () => {
    expect(
      saleVerdict({ salePrice: 500, average: 500, minimum: 500, roseBeforeSale: false }).label,
    ).toBe('greatDeal');
  });

  it('rejects float prices', () => {
    expect(() => saleVerdict({ ...base, salePrice: 6.2, roseBeforeSale: false })).toThrow(
      TypeError,
    );
  });
});

describe('isInflated', () => {
  it('is true only for the two inflated labels', () => {
    expect(isInflated('inflatedStillGood')).toBe(true);
    expect(isInflated('inflatedPartial')).toBe(true);
    expect(isInflated('greatDeal')).toBe(false);
    expect(isInflated('realDiscount')).toBe(false);
    expect(isInflated('notRealDiscount')).toBe(false);
  });
});

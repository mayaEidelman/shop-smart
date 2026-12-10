import { describe, expect, it } from 'vitest';

import { assertAgorot, formatAgorot, priceRange, sumAgorot } from './money';

describe('assertAgorot', () => {
  it('accepts integers', () => {
    expect(assertAgorot(620)).toBe(620);
    expect(assertAgorot(0)).toBe(0);
    expect(assertAgorot(-150)).toBe(-150);
  });

  it('rejects floats and non-finite numbers', () => {
    expect(() => assertAgorot(6.2)).toThrow(TypeError);
    expect(() => assertAgorot(Number.NaN)).toThrow(TypeError);
    expect(() => assertAgorot(Number.POSITIVE_INFINITY)).toThrow(TypeError);
  });
});

describe('formatAgorot', () => {
  it('always shows two decimals by default', () => {
    expect(formatAgorot(620)).toBe('6.20');
    expect(formatAgorot(11370)).toBe('113.70');
    expect(formatAgorot(5)).toBe('0.05');
    expect(formatAgorot(0)).toBe('0.00');
    expect(formatAgorot(18600)).toBe('186.00');
  });

  it("drops .00 in 'auto' mode only for whole shekels", () => {
    expect(formatAgorot(18600, { decimals: 'auto' })).toBe('186');
    expect(formatAgorot(18650, { decimals: 'auto' })).toBe('186.50');
  });

  it('groups thousands', () => {
    expect(formatAgorot(123450)).toBe('1,234.50');
    expect(formatAgorot(100000000)).toBe('1,000,000.00');
  });

  it('formats negative amounts', () => {
    expect(formatAgorot(-770)).toBe('-7.70');
  });
});

describe('sumAgorot', () => {
  it('adds integer amounts exactly', () => {
    expect(sumAgorot([8300, 3070])).toBe(11370);
    expect(sumAgorot([])).toBe(0);
  });

  it('rejects a float in the list', () => {
    expect(() => sumAgorot([100, 0.1])).toThrow(TypeError);
  });
});

describe('priceRange', () => {
  it('returns min and max', () => {
    expect(priceRange([689, 620, 712, 690])).toEqual({ min: 620, max: 712 });
  });

  it('returns null for no prices', () => {
    expect(priceRange([])).toBeNull();
  });
});

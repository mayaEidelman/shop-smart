import { describe, expect, it } from 'vitest';

import { unitPrice } from './unitPrice';

describe('unitPrice', () => {
  it('gives price per kg from grams', () => {
    expect(unitPrice(1290, 'kg', 500)).toEqual({ agorot: 2580, per: 'kg' });
    expect(unitPrice(1490, 'kg', 200)).toEqual({ agorot: 7450, per: 'kg' });
  });

  it('gives price per liter from milliliters', () => {
    expect(unitPrice(620, 'l', 1000)).toEqual({ agorot: 620, per: 'l' });
    expect(unitPrice(890, 'l', 1500)).toEqual({ agorot: 593, per: 'l' }); // 593.33
  });

  it('rounds half up to whole agorot', () => {
    expect(unitPrice(1, 'kg', 2000)).toEqual({ agorot: 1, per: 'kg' }); // 0.5
    expect(unitPrice(1, 'kg', 2001)).toEqual({ agorot: 0, per: 'kg' }); // 0.4998
  });

  it('gives price per item for packs', () => {
    expect(unitPrice(3990, 'unit', 32)).toEqual({ agorot: 125, per: 'unit' }); // 124.69
  });

  it('rejects zero, negative or fractional quantities', () => {
    expect(() => unitPrice(100, 'kg', 0)).toThrow(RangeError);
    expect(() => unitPrice(100, 'kg', -5)).toThrow(RangeError);
    expect(() => unitPrice(100, 'kg', 1.5)).toThrow(RangeError);
  });

  it('rejects a float price', () => {
    expect(() => unitPrice(6.2, 'l', 1000)).toThrow(TypeError);
  });
});

import { describe, expect, it } from 'vitest';

import { formatKm } from './distance';

describe('formatKm', () => {
  it('shows one decimal when needed', () => {
    expect(formatKm(1200)).toBe('1.2');
    expect(formatKm(800)).toBe('0.8');
    expect(formatKm(2449)).toBe('2.4');
  });

  it('drops a zero decimal', () => {
    expect(formatKm(9000)).toBe('9');
    expect(formatKm(4990)).toBe('5');
  });

  it('rejects negative distances', () => {
    expect(() => formatKm(-1)).toThrow(RangeError);
  });
});

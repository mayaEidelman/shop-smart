import { assertAgorot, type Agorot } from './money';

/** How a product is measured. Quantity is in grams for 'kg', milliliters for 'l', items for 'unit'. */
export type UnitType = 'kg' | 'l' | 'unit';

export type UnitPrice = { agorot: Agorot; per: UnitType };

/**
 * Price per kg, per liter or per item, so different pack sizes compare fairly.
 * 500 g for 1,290 agorot → 2,580 agorot per kg. Rounded half up to whole agorot.
 */
export function unitPrice(price: Agorot, unitType: UnitType, quantity: number): UnitPrice {
  assertAgorot(price);
  if (!Number.isSafeInteger(quantity) || quantity <= 0) {
    throw new RangeError(`Expected a positive integer quantity, got ${quantity}`);
  }
  const scale = unitType === 'unit' ? 1 : 1000;
  // round(price * scale / quantity) in integers
  const agorot = Math.floor((price * scale * 2 + quantity) / (2 * quantity));
  return { agorot, per: unitType };
}

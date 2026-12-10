/** Formats meters as kilometers with at most one decimal: 1200 → "1.2", 9000 → "9". */
export function formatKm(meters: number): string {
  if (!Number.isFinite(meters) || meters < 0) {
    throw new RangeError(`Expected a non-negative distance in meters, got ${meters}`);
  }
  const tenths = Math.round(meters / 100);
  const whole = Math.floor(tenths / 10);
  const rest = tenths % 10;
  return rest === 0 ? `${whole}` : `${whole}.${rest}`;
}

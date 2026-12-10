/**
 * Stand-in for history stats the server will precompute. Kept here only so the
 * mock responses are internally consistent; the app must not do this with real data.
 */
import type { HistoryRange, PriceHistory, PricePoint } from '@app/types';

import { MOCK_TODAY } from './data';

const DAY_MS = 86_400_000;

export const rangeDays: Record<HistoryRange, number> = { '1m': 30, '3m': 91, '6m': 182, '1y': 365 };

function toDay(iso: string): number {
  const [y, m, d] = iso.split('-').map(Number);
  return Date.UTC(y!, m! - 1, d!) / DAY_MS;
}

function fromDay(day: number): string {
  return new Date(day * DAY_MS).toISOString().slice(0, 10);
}

export function addDays(iso: string, days: number): string {
  return fromDay(toDay(iso) + days);
}

export function daysBetween(from: string, to: string): number {
  return toDay(to) - toDay(from);
}

/** Price in effect on a date: the last change on or before it. */
function priceOn(series: readonly PricePoint[], date: string): number {
  let price = series[0]!.priceAgorot;
  for (const point of series) {
    if (point.date <= date) price = point.priceAgorot;
    else break;
  }
  return price;
}

/** The series between start and end (inclusive), starting with the price in effect at start. */
export function sliceSeries(
  series: readonly PricePoint[],
  start: string,
  end: string,
): PricePoint[] {
  return [
    { date: start, priceAgorot: priceOn(series, start) },
    ...series.filter((p) => p.date > start && p.date <= end),
  ];
}

/** Time-weighted average, minimum, and the first date the minimum was paid, over [start, end]. */
export function seriesStats(points: readonly PricePoint[], end: string) {
  let weighted = 0;
  let days = 0;
  let min = Number.POSITIVE_INFINITY;
  let minDate = points[0]!.date;
  points.forEach((point, i) => {
    const next = points[i + 1]?.date ?? addDays(end, 1);
    const span = daysBetween(point.date, next);
    weighted += point.priceAgorot * span;
    days += span;
    if (point.priceAgorot < min) {
      min = point.priceAgorot;
      minDate = point.date;
    }
  });
  return { average: Math.round(weighted / days), min, minDate };
}

/** Daily prices for every day in [start, end]. */
function dailyPrices(series: readonly PricePoint[], start: string, end: string): number[] {
  const out: number[] = [];
  for (let d = 0; d <= daysBetween(start, end); d++) out.push(priceOn(series, addDays(start, d)));
  return out;
}

function median(values: number[]): number {
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid]! : Math.round((sorted[mid - 1]! + sorted[mid]!) / 2);
}

/** Starting threshold from the plan; the server will tune it per category. */
const RISE_THRESHOLD_PERCENT = 8;

/**
 * Check 1 from docs/PLAN.md: in the 60 days before the sale, is the price just before
 * the sale higher than the median of the earlier part of that window by more than the threshold?
 */
function detectRise(series: readonly PricePoint[], saleStart: string) {
  const dayBefore = addDays(saleStart, -1);
  const earlier = dailyPrices(series, addDays(saleStart, -60), addDays(saleStart, -31));
  const reference = median(earlier);
  const before = priceOn(series, dayBefore);
  if ((before - reference) * 100 <= reference * RISE_THRESHOLD_PERCENT) return undefined;
  // The date of the last increase before the sale.
  const window = sliceSeries(series, addDays(saleStart, -60), dayBefore);
  const raise = [...window]
    .reverse()
    .find((p, i, arr) => i < arr.length - 1 && p.priceAgorot > arr[i + 1]!.priceAgorot);
  return { date: raise?.date ?? dayBefore, fromAgorot: reference, toAgorot: before };
}

export function buildHistory(input: {
  product: PriceHistory['product'];
  store: PriceHistory['store'];
  series: readonly PricePoint[];
  range: HistoryRange;
  saleStart?: string;
  alertBelowAgorot?: number;
}): PriceHistory {
  const end = MOCK_TODAY;
  const start = addDays(end, -rangeDays[input.range]);
  const points = sliceSeries(input.series, start, end);
  const { average, min, minDate } = seriesStats(points, end);

  let sale: PriceHistory['sale'];
  if (input.saleStart) {
    const dayBefore = addDays(input.saleStart, -1);
    const lookback30 = dailyPrices(input.series, addDays(input.saleStart, -30), dayBefore);
    const rise = detectRise(input.series, input.saleStart);
    sale = {
      startDate: input.saleStart,
      salePriceAgorot: priceOn(input.series, input.saleStart),
      priceBeforeSaleAgorot: priceOn(input.series, dayBefore),
      lowest30DaysBeforeSaleAgorot: Math.min(...lookback30),
      ...(rise ? { rise } : {}),
    };
  }

  const current = points[points.length - 1]!.priceAgorot;
  // Suggest an alert a little under today's price, rounded down to 10 agorot.
  const suggested = Math.floor((current * 97) / 100 / 10) * 10;

  return {
    product: input.product,
    store: input.store,
    range: input.range,
    points,
    endDate: end,
    averageAgorot: average,
    minAgorot: min,
    minDate,
    ...(sale ? { sale } : {}),
    ...(input.alertBelowAgorot !== undefined ? { alertBelowAgorot: input.alertBelowAgorot } : {}),
    suggestedAlertAgorot: suggested,
  };
}

/** A plausible year of prices for products without hand-written history. */
export function genericSeries(base: number): PricePoint[] {
  const pct = (p: number) => base + Math.round((base * p) / 100);
  return [
    { date: addDays(MOCK_TODAY, -365), priceAgorot: pct(6) },
    { date: addDays(MOCK_TODAY, -200), priceAgorot: pct(3) },
    { date: addDays(MOCK_TODAY, -120), priceAgorot: base },
    { date: addDays(MOCK_TODAY, -60), priceAgorot: pct(5) },
    { date: addDays(MOCK_TODAY, -25), priceAgorot: base },
  ];
}

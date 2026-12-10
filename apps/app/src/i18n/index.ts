import { formatAgorot, formatKm, unitPrice, type Agorot, type UnitType } from '@app/core';

import en from './en.json';
import he from './he.json';

/**
 * Every user-facing string lives in he.json (default) and en.json.
 * {{name}} is replaced by a parameter; keys ending in .one/.two/.many are plural forms (tp()).
 */
export type MessageKey = keyof typeof he;
type Messages = Record<MessageKey, string>;

// en.json must have every key he.json has: this assignment fails to compile otherwise.
const english: Messages = en;
const catalogs = { he: he as Messages, en: english };

export type Locale = keyof typeof catalogs;

/**
 * Hebrew only for now. English is translated but not switchable yet: the layout is
 * forced right-to-left on native, and switching direction needs an app reload.
 */
let locale: Locale = 'he';

export function getLocale(): Locale {
  return locale;
}

export function setLocale(next: Locale) {
  locale = next;
}

type Params = Record<string, string | number>;

/** Plural bases: keys that have .one/.two/.many forms. */
export type PluralKey = {
  [K in MessageKey]: K extends `${infer Base}.one` ? Base : never;
}[MessageKey];

/** Translates a key, replacing {{name}} with params.name. */
export function t(key: MessageKey, params?: Params): string {
  const template = catalogs[locale][key];
  if (!params) return template;
  return template.replace(/\{\{(\w+)\}\}/g, (match, name: string) =>
    name in params ? String(params[name]) : match,
  );
}

/** Plural with one, two (Hebrew dual) and many forms. {{count}} is filled in. */
export function tp(base: PluralKey, count: number, params?: Params): string {
  const form = count === 1 ? 'one' : count === 2 ? 'two' : 'many';
  return t(`${base}.${form}` as MessageKey, { count, ...params });
}

// ── Formatting helpers ───────────────────────────────────────────────

/** 620 → "6.20 ₪". */
export function price(agorot: Agorot, decimals: 'always' | 'auto' = 'always'): string {
  return t('money.amount', { amount: formatAgorot(agorot, { decimals }) });
}

/** 620 → "6.20" (no currency sign, for compact places like charts). */
export function amount(agorot: Agorot): string {
  return formatAgorot(agorot);
}

export function priceRangeText(min: Agorot, max: Agorot): string {
  return t('money.range', { min: formatAgorot(min), max: formatAgorot(max) });
}

/** "6.20 ₪ לליטר" for a 1-liter pack at 6.20 ₪. */
export function unitPriceText(agorot: Agorot, unitType: UnitType, quantity: number): string {
  const unit = unitPrice(agorot, unitType, quantity);
  return t(`unitPrice.${unit.per}`, { price: price(unit.agorot) });
}

/** 1200 → "1.2 ק״מ". */
export function km(meters: number): string {
  return t('distance.km', { km: formatKm(meters) });
}

function parseIsoDate(iso: string): { day: number; month: number } {
  const [, month, day] = iso.split('-').map(Number);
  return { day: day ?? 1, month: month ?? 1 };
}

export function monthShort(month: number): string {
  return t(`month.short.${month}` as MessageKey);
}

export function monthFull(month: number): string {
  return t(`month.full.${month}` as MessageKey);
}

/** "2026-11-02" → "2 בנוב׳". */
export function dayMonth(iso: string): string {
  const { day, month } = parseIsoDate(iso);
  return t('date.dayMonth', { day, month: monthShort(month) });
}

/** "2026-11-02" → "נובמבר". */
export function monthOf(iso: string): string {
  return monthFull(parseIsoDate(iso).month);
}

/** "לפני 20 דק׳". */
export function timeAgo(isoDateTime: string, now = Date.now()): string {
  const minutes = Math.max(0, Math.round((now - Date.parse(isoDateTime)) / 60_000));
  if (minutes < 1) return t('time.justNow');
  if (minutes < 60) return t('time.minutesAgo', { count: minutes });
  return tp('count.hoursAgo', Math.round(minutes / 60));
}

export function storeName(store: { chainName: string; branch: string }): string {
  return store.branch
    ? t('store.name', { chain: store.chainName, branch: store.branch })
    : store.chainName;
}

export function greeting(name: string, now = new Date()): string {
  const hour = now.getHours();
  if (hour >= 5 && hour < 12) return t('home.greeting.morning', { name });
  if (hour >= 12 && hour < 17) return t('home.greeting.noon', { name });
  if (hour >= 17 && hour < 22) return t('home.greeting.evening', { name });
  return t('home.greeting.night', { name });
}

/** Browser tab title: "השוואת מחירים · Shop Smart". */
export function pageTitle(page: string): string {
  return t('title.format', { page, app: t('app.name') });
}

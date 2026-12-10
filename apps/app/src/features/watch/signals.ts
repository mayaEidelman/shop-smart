import type { WatchItem } from '@app/types';
import type { ColorName } from '@app/ui';

import { price, t, tp } from '@/i18n';

type SignalType = WatchItem['signal']['type'];

/** Dot / stripe color and text color for each kind of watch signal. */
export const signalTone: Record<SignalType, { accent: ColorName; text: ColorName }> = {
  belowTarget: { accent: 'green', text: 'green' },
  lowest: { accent: 'green', text: 'textMuted' },
  inflatedSale: { accent: 'orange', text: 'orangeText' },
  waitForSale: { accent: 'blue', text: 'blue' },
  target: { accent: 'textMuted', text: 'textMuted' },
  stable: { accent: 'textMuted', text: 'textMuted' },
};

export type WatchFilter = 'all' | 'dropped' | 'inflated' | 'wait';

export function matchesFilter(item: WatchItem, filter: WatchFilter): boolean {
  switch (filter) {
    case 'all':
      return true;
    case 'dropped':
      return item.signal.type === 'belowTarget' || item.signal.type === 'lowest';
    case 'inflated':
      return item.signal.type === 'inflatedSale';
    case 'wait':
      return item.signal.type === 'waitForSale';
  }
}

/** One-line status, for lists. */
export function shortSignal(item: WatchItem): string {
  const s = item.signal;
  switch (s.type) {
    case 'belowTarget':
      return t('signal.belowTarget.short', { price: price(item.priceAgorot) });
    case 'inflatedSale':
      return t('signal.inflated.short');
    case 'waitForSale':
      return t('signal.wait.short', { when: tp('count.aboutWeeks', s.weeksUntilSale) });
    case 'lowest':
      return t('signal.lowest', { months: s.months });
    case 'target':
      return t('signal.target', { target: price(s.targetAgorot) });
    case 'stable':
      return t('signal.stable');
  }
}

/** Full explanation, for update cards. */
export function longSignal(item: WatchItem): string {
  const s = item.signal;
  switch (s.type) {
    case 'belowTarget':
      return t('signal.belowTarget.long', { target: price(s.targetAgorot), store: s.storeName });
    case 'inflatedSale':
      return t('signal.inflated.long', { rise: s.risePercent, below: s.belowAveragePercent });
    case 'waitForSale':
      return t('signal.wait.long', { hits: s.saleMonths, months: s.ofMonths });
    default:
      return shortSignal(item);
  }
}

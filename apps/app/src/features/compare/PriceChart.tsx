import type { PriceHistory } from '@app/types';
import { colors, CONTENT_MAX_WIDTH, fontFamily, SIDE_NAV_WIDTH, WIDE_BREAKPOINT } from '@app/ui';
import { useState } from 'react';
import { useWindowDimensions, View } from 'react-native';
import Svg, { Circle, Line, Path, Rect, Text as SvgText } from 'react-native-svg';

import { amount, dayMonth, monthShort, price, t } from '@/i18n';

const HEIGHT = 176;
const PLOT_TOP = 22;
const PLOT_BOTTOM = 150;
const DAY_MS = 86_400_000;

const dayOf = (iso: string) => Date.parse(`${iso}T00:00:00Z`) / DAY_MS;

/**
 * Step chart of price changes with average and minimum lines, the sale period
 * shaded and the pre-sale price rise marked. Time runs left to right, as in the design.
 */
export function PriceChart({ history }: { history: PriceHistory }) {
  // Draw right away from an estimate, then use the measured width.
  const screen = useWindowDimensions();
  const [measured, setMeasured] = useState<number>();
  const width = measured ?? estimateWidth(screen.width);
  const current = history.points[history.points.length - 1]!.priceAgorot;

  const label = t('history.chart.a11y', {
    avg: price(history.averageAgorot),
    min: price(history.minAgorot),
    current: price(current),
  });

  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={label}
      onLayout={(e) => setMeasured(Math.floor(e.nativeEvent.layout.width))}
      style={{ height: HEIGHT }}
    >
      {width > 0 ? <ChartSvg history={history} width={width} /> : null}
    </View>
  );
}

/** Phones: full width minus margins. Wide: the chart column (3 of 5) of the content area. */
function estimateWidth(screenWidth: number): number {
  if (screenWidth < WIDE_BREAKPOINT) return screenWidth - 66;
  const content = Math.min(screenWidth - SIDE_NAV_WIDTH - 48, CONTENT_MAX_WIDTH);
  return Math.floor(content * 0.6) - 64;
}

function ChartSvg({ history: h, width: w }: { history: PriceHistory; width: number }) {
  const { points, sale } = h;
  const start = dayOf(points[0]!.date);
  const end = dayOf(h.endDate) + 1;
  const x = (iso: string) => ((dayOf(iso) - start) / (end - start)) * w;

  const prices = points.map((p) => p.priceAgorot);
  const hi = Math.max(...prices);
  const lo = Math.min(...prices, h.averageAgorot);
  const span = Math.max(hi - lo, 1);
  const y = (agorot: number) =>
    PLOT_TOP + ((hi + span * 0.1 - agorot) / (span * 1.2)) * (PLOT_BOTTOM - PLOT_TOP);

  let path = `M0 ${y(points[0]!.priceAgorot).toFixed(1)}`;
  for (const point of points.slice(1)) {
    path += ` H${x(point.date).toFixed(1)} V${y(point.priceAgorot).toFixed(1)}`;
  }
  path += ` H${w}`;

  const saleX = sale && sale.startDate >= points[0]!.date ? x(sale.startDate) : undefined;
  const rise = sale?.rise;
  const raised =
    rise && rise.date >= points[0]!.date
      ? { date: rise.date, priceAgorot: rise.toAgorot }
      : undefined;

  // Month ticks: the 1st of each month in range, at most 5 labels.
  const ticks: { x: number; label: string }[] = [];
  const startDate = new Date(start * DAY_MS);
  const cursor = new Date(Date.UTC(startDate.getUTCFullYear(), startDate.getUTCMonth() + 1, 1));
  while (cursor.getTime() / DAY_MS < end) {
    const iso = cursor.toISOString().slice(0, 10);
    ticks.push({ x: x(iso), label: monthShort(cursor.getUTCMonth() + 1) });
    cursor.setUTCMonth(cursor.getUTCMonth() + 1);
  }
  const every = Math.ceil(ticks.length / 5);
  const shownTicks = ticks.filter((_, i) => i % every === 0);

  const font = { fontFamily: fontFamily[400], fontSize: 11 };
  const avgY = y(h.averageAgorot);
  const minY = y(h.minAgorot);

  return (
    <Svg width={w} height={HEIGHT} style={{ direction: 'ltr' }}>
      {saleX !== undefined ? (
        <>
          <Rect
            x={saleX}
            y={4}
            width={w - saleX}
            height={PLOT_BOTTOM - 4}
            fill={colors.green}
            fillOpacity={0.08}
          />
          <SvgText
            x={(saleX + w) / 2}
            y={16}
            textAnchor="middle"
            {...font}
            fontSize={10.5}
            fontFamily={fontFamily[600]}
            fill={colors.green}
          >
            {t('history.chart.sale')}
          </SvgText>
        </>
      ) : null}

      <Line x1={0} y1={avgY} x2={w} y2={avgY} stroke={colors.textMuted} strokeDasharray="4 4" />
      <Line x1={0} y1={minY} x2={w} y2={minY} stroke={colors.green} strokeDasharray="2 3" />

      <Path d={path} fill="none" stroke={colors.text} strokeWidth={2.2} strokeLinejoin="round" />

      <SvgText x={4} y={avgY - 5} {...font} fill={colors.textMuted}>
        {t('history.chart.average', { value: amount(h.averageAgorot) })}
      </SvgText>
      <SvgText x={w * 0.3} y={minY - 5} {...font} fill={colors.green}>
        {t('history.chart.minimum', { value: amount(h.minAgorot) })}
      </SvgText>

      {raised ? (
        <>
          <Circle cx={x(raised.date)} cy={y(raised.priceAgorot)} r={5} fill={colors.orange} />
          <SvgText
            x={x(raised.date) + (x(raised.date) > w / 2 ? -8 : 8)}
            y={y(raised.priceAgorot) - 8}
            textAnchor={x(raised.date) > w / 2 ? 'end' : 'start'}
            {...font}
            fontFamily={fontFamily[600]}
            fill={colors.orangeText}
          >
            {t('history.chart.peak', {
              price: price(raised.priceAgorot),
              date: dayMonth(raised.date),
            })}
          </SvgText>
        </>
      ) : null}

      {shownTicks.map((tick) => (
        <SvgText
          key={`${tick.x}`}
          x={Math.min(Math.max(tick.x, 14), w - 14)}
          y={170}
          textAnchor="middle"
          {...font}
          fill={colors.textMuted}
        >
          {tick.label}
        </SvgText>
      ))}
    </Svg>
  );
}

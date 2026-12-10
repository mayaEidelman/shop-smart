import Svg, { Polyline } from 'react-native-svg';

import { colors } from '../theme';

export type SparklineProps = {
  /** Values oldest first. Any unit; only the shape matters. */
  values: readonly number[];
  width: number;
  height: number;
  color?: string;
  strokeWidth?: number;
};

/** Small trend line. Time always runs left to right, even in RTL. */
export function Sparkline({
  values,
  width,
  height,
  color = colors.textMuted,
  strokeWidth = 1.6,
}: SparklineProps) {
  const pad = Math.max(2, strokeWidth);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min;
  const innerW = width - pad * 2;
  const innerH = height - pad * 2;

  const points = values
    .map((value, i) => {
      const x = pad + (values.length === 1 ? innerW / 2 : (i / (values.length - 1)) * innerW);
      // Higher price → higher on screen. Flat series sits in the middle.
      const y = span === 0 ? height / 2 : pad + (1 - (value - min) / span) * innerH;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');

  return (
    <Svg width={width} height={height}>
      <Polyline
        points={points}
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

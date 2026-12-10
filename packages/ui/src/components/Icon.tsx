import Svg, { Circle, Path, Rect } from 'react-native-svg';

import { colors } from '../theme';

/** Paths copied from docs/designs (24×24, stroke icons). */
const icons = {
  bell: (
    <>
      <Path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
      <Path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
    </>
  ),
  search: (
    <>
      <Circle cx={11} cy={11} r={7} />
      <Path d="M20 20l-4-4" />
    </>
  ),
  barcode: <Path d="M3 7V4h3M21 7V4h-3M3 17v3h3M21 17v3h-3M7 8v8M10 8v8M13 8v8M17 8v8" />,
  home: (
    <>
      <Path d="M4 11l8-7 8 7v9H4z" />
      <Path d="M10 20v-5h4v5" />
    </>
  ),
  basket: (
    <>
      <Path d="M3 6h18l-2 12H5z" />
      <Path d="M8 6l3-3M16 6l-3-3" />
    </>
  ),
  trend: (
    <>
      <Path d="M3 17l6-6 4 4 8-8" />
      <Path d="M15 7h6v6" />
    </>
  ),
  card: (
    <>
      <Rect x={3} y={6} width={18} height={13} rx={2} />
      <Path d="M3 10h18" />
    </>
  ),
  /** Points right: "back" in a right-to-left layout. */
  back: <Path d="M9 6l6 6-6 6" />,
  /** Points left: "forward" in a right-to-left layout. */
  forward: <Path d="M15 6l-6 6 6 6" />,
  bottle: (
    <>
      <Path d="M8 2h8v4l2 3v13H6V9l2-3z" />
      <Path d="M6 12h12" />
    </>
  ),
  warning: (
    <>
      <Path d="M12 3l10 18H2z" />
      <Path d="M12 10v5M12 18h.01" />
    </>
  ),
  check: <Path d="M5 12l5 5 9-10" />,
  info: (
    <>
      <Circle cx={12} cy={12} r={9} />
      <Path d="M12 11v5M12 8h.01" />
    </>
  ),
  plus: <Path d="M12 5v14M5 12h14" />,
  close: <Path d="M6 6l12 12M18 6L6 18" />,
} as const;

export type IconName = keyof typeof icons;

export type IconProps = {
  name: IconName;
  size?: number;
  color?: string;
  strokeWidth?: number;
};

export function Icon({ name, size = 22, color = colors.text, strokeWidth = 2 }: IconProps) {
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {icons[name]}
    </Svg>
  );
}

import { Children, isValidElement, type ReactNode } from 'react';
import { useWindowDimensions, View, type StyleProp, type ViewStyle } from 'react-native';

/**
 * From this width (web desktop, tablets) the app uses a side navigation and
 * multi-column layouts. Below it, the phone designs.
 */
export const WIDE_BREAKPOINT = 900;

/** Widest the content area grows on large screens, so lines stay readable. */
export const CONTENT_MAX_WIDTH = 1200;

/** Width of the side navigation on wide screens. */
export const SIDE_NAV_WIDTH = 232;

export function useIsWide(): boolean {
  const { width } = useWindowDimensions();
  return width >= WIDE_BREAKPOINT;
}

/**
 * Side-by-side columns on wide screens, stacked in order on phones.
 * `weights` sets each column's share of the width (default equal).
 */
export function Columns({
  children,
  weights,
  gap = 8,
  style,
}: {
  children: ReactNode;
  weights?: number[];
  gap?: number;
  style?: StyleProp<ViewStyle>;
}) {
  const wide = useIsWide();
  const columns = Children.toArray(children).filter(isValidElement);
  if (!wide) return <View style={style}>{columns}</View>;
  return (
    <View style={[{ flexDirection: 'row', alignItems: 'flex-start', gap }, style]}>
      {columns.map((column, i) => (
        <View key={column.key ?? i} style={{ flex: weights?.[i] ?? 1, minWidth: 0 }}>
          {column}
        </View>
      ))}
    </View>
  );
}

/**
 * Cards in a grid: one column on phones, `wideColumns` on wide screens.
 * Children should not set their own horizontal margins.
 */
export function Grid({
  children,
  wideColumns = 2,
  gap = 8,
  style,
}: {
  children: ReactNode;
  wideColumns?: number;
  gap?: number;
  style?: StyleProp<ViewStyle>;
}) {
  const wide = useIsWide();
  const items = Children.toArray(children).filter(isValidElement);
  if (!wide) return <View style={[{ gap }, style]}>{items}</View>;
  return (
    <View style={[{ flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -gap / 2 }, style]}>
      {items.map((item, i) => (
        <View
          key={item.key ?? i}
          style={{ width: `${100 / wideColumns}%`, paddingHorizontal: gap / 2, paddingBottom: gap }}
        >
          {item}
        </View>
      ))}
    </View>
  );
}

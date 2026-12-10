import { Children, isValidElement, type ReactNode } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';

import { colors, radius as radii, type ColorName } from '../theme';

export type CardProps = {
  children?: ReactNode;
  style?: StyleProp<ViewStyle>;
  /** Corner radius token. Default 'xl' (16). */
  radius?: keyof typeof radii;
};

/** White surface with a hairline border. */
export function Card({ children, style, radius = 'xl' }: CardProps) {
  return (
    <View
      style={[
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
          borderWidth: 1,
          borderRadius: radii[radius],
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}

/** Card whose children are rows separated by dividers. */
export function ListGroup({ children, style, radius = 'xl' }: CardProps) {
  const rows = Children.toArray(children).filter(isValidElement);
  return (
    <Card radius={radius} style={[{ overflow: 'hidden' }, style]}>
      {rows.map((row, index) => (
        <View
          key={row.key ?? index}
          style={
            index < rows.length - 1 && { borderBottomWidth: 1, borderBottomColor: colors.divider }
          }
        >
          {row}
        </View>
      ))}
    </Card>
  );
}

export function StatusDot({ color, size = 10 }: { color: ColorName; size?: number }) {
  return (
    <View
      accessible={false}
      style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: colors[color] }}
    />
  );
}

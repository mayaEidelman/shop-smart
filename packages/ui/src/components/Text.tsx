import { Text as RNText, type TextProps as RNTextProps } from 'react-native';

import { colors, fontFamily, type ColorName, type FontWeight } from '../theme';

export type TextProps = RNTextProps & {
  size?: number;
  weight?: FontWeight;
  color?: ColorName;
  strike?: boolean;
  lineHeight?: number;
};

export function Text({
  size = 14,
  weight = 400,
  color = 'text',
  strike = false,
  lineHeight,
  style,
  ...rest
}: TextProps) {
  return (
    <RNText
      {...rest}
      style={[
        {
          fontFamily: fontFamily[weight],
          fontSize: size,
          color: colors[color],
          lineHeight: lineHeight ?? Math.round(size * 1.3),
        },
        strike && { textDecorationLine: 'line-through' },
        style,
      ]}
    />
  );
}

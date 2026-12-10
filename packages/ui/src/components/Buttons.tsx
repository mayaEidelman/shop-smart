import { type ReactNode } from 'react';
import { Pressable, View, type StyleProp, type ViewStyle } from 'react-native';

import { colors, radius, touchTarget } from '../theme';
import { Icon, type IconName } from './Icon';
import { Text } from './Text';

type ButtonVariant = 'dark' | 'primary' | 'outline' | 'dashed' | 'link';

const variantStyles: Record<
  ButtonVariant,
  { container: ViewStyle; text: 'onDark' | 'text' | 'green'; weight: 500 | 600 }
> = {
  dark: { container: { backgroundColor: colors.text }, text: 'onDark', weight: 600 },
  primary: { container: { backgroundColor: colors.green }, text: 'onDark', weight: 600 },
  outline: {
    container: {
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.borderStrong,
    },
    text: 'text',
    weight: 500,
  },
  dashed: {
    container: {
      backgroundColor: 'transparent',
      borderWidth: 1,
      borderStyle: 'dashed',
      borderColor: colors.borderDashed,
    },
    text: 'green',
    weight: 500,
  },
  link: { container: { backgroundColor: 'transparent' }, text: 'green', weight: 500 },
};

export type ButtonProps = {
  label: string;
  onPress?: () => void;
  variant?: ButtonVariant;
  height?: number;
  fontSize?: number;
  disabled?: boolean;
  accessibilityHint?: string;
  style?: StyleProp<ViewStyle>;
};

export function Button({
  label,
  onPress,
  variant = 'dark',
  height = 52,
  fontSize = 16,
  disabled = false,
  accessibilityHint,
  style,
}: ButtonProps) {
  const v = variantStyles[variant];
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      accessibilityHint={accessibilityHint}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        {
          height: Math.max(height, variant === 'link' ? 40 : touchTarget),
          paddingHorizontal: 16,
          borderRadius: radius.lg,
          alignItems: 'center',
          justifyContent: 'center',
        },
        v.container,
        (pressed || disabled) && { opacity: disabled ? 0.5 : 0.8 },
        style,
      ]}
    >
      <Text size={fontSize} weight={v.weight} color={v.text} numberOfLines={1}>
        {label}
      </Text>
    </Pressable>
  );
}

export type IconButtonProps = {
  icon: IconName;
  accessibilityLabel: string;
  onPress?: () => void;
  variant?: 'plain' | 'surface';
  size?: number;
  iconSize?: number;
  /** Small orange dot for unread items. */
  badge?: boolean;
};

export function IconButton({
  icon,
  accessibilityLabel,
  onPress,
  variant = 'plain',
  size = touchTarget,
  iconSize = variant === 'plain' ? 22 : 20,
  badge = false,
}: IconButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      style={({ pressed }) => [
        {
          width: size,
          height: size,
          alignItems: 'center',
          justifyContent: 'center',
        },
        variant === 'surface' && {
          backgroundColor: colors.surface,
          borderColor: colors.border,
          borderWidth: 1,
          borderRadius: radius.lg,
        },
        pressed && { opacity: 0.7 },
      ]}
    >
      <Icon name={icon} size={iconSize} />
      {badge ? (
        <View
          style={{
            position: 'absolute',
            top: 8,
            end: 9,
            width: 8,
            height: 8,
            borderRadius: 4,
            backgroundColor: colors.orange,
          }}
        />
      ) : null}
    </Pressable>
  );
}

/** A pressable text link, like "הכל (12)". */
export function TextLink({
  label,
  onPress,
  size = 13,
  weight = 400,
  color = 'green',
}: {
  label: string;
  onPress?: () => void;
  size?: number;
  weight?: 400 | 500 | 600;
  color?: 'green' | 'blue';
}) {
  return (
    <Pressable
      accessibilityRole="link"
      onPress={onPress}
      hitSlop={12}
      style={({ pressed }) => pressed && { opacity: 0.6 }}
    >
      <Text size={size} weight={weight} color={color}>
        {label}
      </Text>
    </Pressable>
  );
}

/** Wraps any content in a full-width pressable row. */
export function PressableRow({
  children,
  onPress,
  accessibilityLabel,
  style,
}: {
  children: ReactNode;
  onPress?: () => void;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <Pressable
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      disabled={!onPress}
      style={({ pressed }) => [style, pressed && { opacity: 0.75 }]}
    >
      {children}
    </Pressable>
  );
}

import { Pressable, Switch, View, type StyleProp, type ViewStyle } from 'react-native';

import { colors, radius } from '../theme';
import { Icon } from './Icon';
import { Text } from './Text';

// ── Chip ─────────────────────────────────────────────────────────────

export type ChipVariant = 'filter' | 'check' | 'dashed';

export type ChipProps = {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  /**
   * filter: dark when selected (watch filters, store sets).
   * check: soft green with a check mark when selected (wallet chain clubs).
   * dashed: "add new" chip.
   */
  variant?: ChipVariant;
};

export function Chip({ label, selected = false, onPress, variant = 'filter' }: ChipProps) {
  const height = variant === 'check' ? 36 : 34;
  let container: ViewStyle;
  let textColor: 'onDark' | 'text' | 'textSecondary' | 'greenDark';
  if (variant === 'dashed') {
    container = { borderWidth: 1, borderStyle: 'dashed', borderColor: colors.borderDashed };
    textColor = 'textSecondary';
  } else if (variant === 'check') {
    container = selected
      ? { borderWidth: 1, borderColor: colors.green, backgroundColor: colors.greenSoft }
      : { borderWidth: 1, borderColor: colors.borderStrong, backgroundColor: colors.surface };
    textColor = selected ? 'greenDark' : 'textSecondary';
  } else {
    container = selected
      ? { backgroundColor: colors.text }
      : { borderWidth: 1, borderColor: colors.borderStrong, backgroundColor: colors.surface };
    textColor = selected ? 'onDark' : 'text';
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={variant === 'dashed' ? undefined : { selected }}
      onPress={onPress}
      hitSlop={{ top: 5, bottom: 5 }}
      style={({ pressed }) => [
        {
          height,
          paddingHorizontal: variant === 'filter' ? 12 : 14,
          borderRadius: radius.pill,
          flexDirection: 'row',
          alignItems: 'center',
          gap: 4,
        },
        container,
        pressed && { opacity: 0.75 },
      ]}
    >
      {variant === 'check' && selected ? (
        <Icon name="check" size={14} color={colors.greenDark} strokeWidth={2.4} />
      ) : null}
      <Text size={13} weight={selected ? 600 : 400} color={textColor}>
        {label}
      </Text>
    </Pressable>
  );
}

// ── Segmented control ────────────────────────────────────────────────

export type SegmentedOption<T extends string> = { value: T; label: string };

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  accessibilityLabel,
  style,
}: {
  options: readonly SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
  accessibilityLabel: string;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <View
      accessibilityRole="tablist"
      accessibilityLabel={accessibilityLabel}
      style={[
        {
          padding: 4,
          borderRadius: radius.md,
          backgroundColor: colors.segmentTrack,
          flexDirection: 'row',
          gap: 4,
        },
        style,
      ]}
    >
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            onPress={() => onChange(option.value)}
            style={[
              {
                flex: 1,
                height: 36,
                borderRadius: 9,
                alignItems: 'center',
                justifyContent: 'center',
              },
              selected && {
                backgroundColor: colors.surface,
                boxShadow: '0 1px 2px rgba(0,0,0,0.08)',
              },
            ]}
          >
            <Text
              size={13}
              weight={selected ? 600 : 400}
              color={selected ? 'text' : 'textSecondary'}
            >
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

// ── Stepper ──────────────────────────────────────────────────────────

export function Stepper({
  value,
  onDecrement,
  onIncrement,
  decrementLabel,
  incrementLabel,
  canDecrement = true,
  canIncrement = true,
  format = String,
}: {
  value: number;
  /** How to show the value, e.g. as a price. */
  format?: (value: number) => string;
  onDecrement: () => void;
  onIncrement: () => void;
  decrementLabel: string;
  incrementLabel: string;
  canDecrement?: boolean;
  canIncrement?: boolean;
}) {
  const button = (label: string, symbol: string, onPress: () => void, enabled: boolean) => (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !enabled }}
      disabled={!enabled}
      onPress={onPress}
      hitSlop={6}
      style={({ pressed }) => [
        { width: 32, height: 32, alignItems: 'center', justifyContent: 'center' },
        (pressed || !enabled) && { opacity: enabled ? 0.6 : 0.3 },
      ]}
    >
      <Text size={18} lineHeight={22}>
        {symbol}
      </Text>
    </Pressable>
  );

  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 2,
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: radius.sm,
      }}
    >
      {button(decrementLabel, '−', onDecrement, canDecrement)}
      <Text
        size={14}
        weight={600}
        style={{ minWidth: 18, textAlign: 'center' }}
        accessibilityLiveRegion="polite"
      >
        {format(value)}
      </Text>
      {button(incrementLabel, '+', onIncrement, canIncrement)}
    </View>
  );
}

// ── Checkbox and switch ──────────────────────────────────────────────

/** Visual checkbox. Put it inside a pressable row with accessibilityRole="checkbox". */
export function Checkbox({ checked }: { checked: boolean }) {
  return (
    <View
      accessible={false}
      style={{
        width: 20,
        height: 20,
        borderRadius: 5,
        borderWidth: checked ? 0 : 1.5,
        borderColor: colors.borderDashed,
        backgroundColor: checked ? colors.green : colors.surface,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {checked ? <Icon name="check" size={14} color={colors.onDark} strokeWidth={3} /> : null}
    </View>
  );
}

export function Toggle({
  value,
  onValueChange,
  accessibilityLabel,
}: {
  value: boolean;
  onValueChange: (value: boolean) => void;
  accessibilityLabel: string;
}) {
  return (
    <Switch
      value={value}
      onValueChange={onValueChange}
      accessibilityLabel={accessibilityLabel}
      trackColor={{ true: colors.green, false: colors.borderStrong }}
      thumbColor={colors.surface}
      ios_backgroundColor={colors.borderStrong}
    />
  );
}

// ── Avatar ───────────────────────────────────────────────────────────

const avatarTones = {
  green: { bg: colors.greenTint, fg: 'green' },
  orange: { bg: colors.orangeSoft, fg: 'orangeText' },
  blue: { bg: '#E6EEF8', fg: 'blue' },
} as const;

export function Avatar({
  initial,
  tone = 'green',
  size = 32,
  square = false,
}: {
  initial: string;
  tone?: keyof typeof avatarTones | 'muted';
  size?: number;
  square?: boolean;
}) {
  const palette =
    tone === 'muted' ? { bg: colors.divider, fg: 'textMuted' as const } : avatarTones[tone];
  return (
    <View
      accessible={false}
      style={{
        width: size,
        height: size,
        borderRadius: square ? 10 : size / 2,
        backgroundColor: palette.bg,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: square ? 0 : 2,
        borderColor: colors.background,
      }}
    >
      <Text size={square ? 14 : 13} weight={square ? 700 : 600} color={palette.fg}>
        {initial}
      </Text>
    </View>
  );
}

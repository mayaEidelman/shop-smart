import { Pressable, View } from 'react-native';

import { SIDE_NAV_WIDTH } from '../layout';
import { colors, radius } from '../theme';
import { Icon, type IconName } from './Icon';
import { Text } from './Text';

export type NavItem = {
  key: string;
  label: string;
  icon: IconName;
  active: boolean;
  onPress: () => void;
};

/** Phone tab bar from the designs: Home · Compare · Basket · Watch · Clubs, right to left. */
export function BottomNav({
  items,
  accessibilityLabel,
  bottomInset,
}: {
  items: NavItem[];
  accessibilityLabel: string;
  bottomInset: number;
}) {
  return (
    <View
      accessibilityRole="tablist"
      accessibilityLabel={accessibilityLabel}
      style={{
        flexDirection: 'row',
        justifyContent: 'space-around',
        paddingTop: 8,
        paddingHorizontal: 4,
        paddingBottom: Math.max(bottomInset, 16),
        backgroundColor: colors.surface,
        borderTopWidth: 1,
        borderTopColor: colors.border,
      }}
    >
      {items.map((item) => {
        const color = item.active ? colors.green : colors.textMuted;
        return (
          <Pressable
            key={item.key}
            accessibilityRole="tab"
            accessibilityState={{ selected: item.active }}
            onPress={item.onPress}
            style={{ minWidth: 56, minHeight: 44, alignItems: 'center', gap: 3, paddingTop: 4 }}
          >
            <Icon name={item.icon} color={color} />
            <Text
              size={11}
              weight={item.active ? 600 : 400}
              color={item.active ? 'green' : 'textMuted'}
            >
              {item.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

/** Side navigation for wide screens. Sits on the start side (right, in Hebrew). */
export function SideNav({
  items,
  title,
  accessibilityLabel,
  topInset = 0,
}: {
  items: NavItem[];
  title: string;
  accessibilityLabel: string;
  topInset?: number;
}) {
  return (
    <View
      accessibilityRole="tablist"
      accessibilityLabel={accessibilityLabel}
      style={{
        width: SIDE_NAV_WIDTH,
        paddingTop: 24 + topInset,
        paddingHorizontal: 12,
        backgroundColor: colors.surface,
        borderEndWidth: 1,
        borderEndColor: colors.border,
        gap: 4,
      }}
    >
      <Text
        accessibilityRole="header"
        size={20}
        weight={700}
        color="green"
        style={{ paddingHorizontal: 12, paddingBottom: 20 }}
      >
        {title}
      </Text>
      {items.map((item) => (
        <Pressable
          key={item.key}
          accessibilityRole="tab"
          accessibilityState={{ selected: item.active }}
          onPress={item.onPress}
          style={({ pressed, hovered }: { pressed: boolean; hovered?: boolean }) => [
            {
              flexDirection: 'row',
              alignItems: 'center',
              gap: 12,
              height: 48,
              paddingHorizontal: 12,
              borderRadius: radius.md,
            },
            item.active
              ? { backgroundColor: colors.greenSoft }
              : (hovered || pressed) && { backgroundColor: colors.background },
          ]}
        >
          <Icon name={item.icon} color={item.active ? colors.green : colors.textSecondary} />
          <Text
            size={15}
            weight={item.active ? 600 : 500}
            color={item.active ? 'greenDark' : 'textSecondary'}
          >
            {item.label}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

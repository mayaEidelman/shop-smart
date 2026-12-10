import { View } from 'react-native';

import { TextLink } from './Buttons';
import { Text } from './Text';

export function SectionHeader({
  title,
  actionLabel,
  onAction,
  note,
  tone = 'strong',
}: {
  title: string;
  actionLabel?: string;
  onAction?: () => void;
  /** Muted text on the far side, e.g. "רדיוס 5 ק״מ · ממוין לפי מחיר". */
  note?: string;
  /** strong: 15px text color. muted: 14px secondary color. */
  tone?: 'strong' | 'muted';
}) {
  return (
    <View
      style={{
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'baseline',
        paddingTop: 16,
        paddingBottom: 6,
        paddingHorizontal: 20,
      }}
    >
      <Text
        accessibilityRole="header"
        size={tone === 'strong' ? 15 : 14}
        weight={600}
        color={tone === 'strong' ? 'text' : 'textSecondary'}
      >
        {title}
      </Text>
      {actionLabel ? <TextLink label={actionLabel} onPress={onAction} /> : null}
      {note ? (
        <Text size={12} color="textMuted">
          {note}
        </Text>
      ) : null}
    </View>
  );
}

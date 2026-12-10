import { View } from 'react-native';

import { Text } from './Text';

/**
 * A price aligned to the end side (left, in Hebrew), with an optional struck-through
 * shelf price and a unit price line ("6.20 ₪ לליטר"). Strings come formatted from the app.
 */
export function PriceTag({
  price,
  was,
  wasLabel,
  unit,
  highlight = false,
  size = 16,
}: {
  price: string;
  was?: string;
  /** Spoken label for the struck-through price, e.g. "מחיר מדף 6.89 ₪". */
  wasLabel?: string;
  unit?: string;
  highlight?: boolean;
  size?: number;
}) {
  return (
    // flex-end is the left edge in RTL on every platform (textAlign is not).
    <View style={{ alignItems: 'flex-end' }}>
      <Text size={size} weight={700} color={highlight ? 'green' : 'text'}>
        {price}
      </Text>
      {was ? (
        <Text size={11} color="textMuted" strike accessibilityLabel={wasLabel}>
          {was}
        </Text>
      ) : null}
      {unit ? (
        <Text size={11} color="textMuted">
          {unit}
        </Text>
      ) : null}
    </View>
  );
}

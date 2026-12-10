import { Button, colors, fontFamily, Text } from '@app/ui';
import { useState } from 'react';
import { TextInput, View } from 'react-native';

import { t } from '@/i18n';

/** Type the digits under the bars. The web fallback, and an option next to the camera. */
export function ManualBarcodeEntry({ onSubmit }: { onSubmit: (barcode: string) => void }) {
  const [value, setValue] = useState('');
  const digits = value.replace(/\D/g, '');
  const submit = () => {
    if (digits.length >= 8) onSubmit(digits);
  };

  return (
    <View style={{ gap: 8 }}>
      <Text size={13} color="textSecondary">
        {t('scanner.typeInstead')}
      </Text>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <TextInput
          value={value}
          onChangeText={setValue}
          onSubmitEditing={submit}
          inputMode="numeric"
          keyboardType="number-pad"
          returnKeyType="search"
          accessibilityLabel={t('scanner.typeLabel')}
          placeholder={t('scanner.typePlaceholder')}
          placeholderTextColor={colors.textMuted}
          maxLength={14}
          style={{
            flex: 1,
            minWidth: 0,
            height: 48,
            paddingHorizontal: 14,
            borderRadius: 14,
            borderWidth: 1,
            borderColor: colors.border,
            backgroundColor: colors.surface,
            fontFamily: fontFamily[400],
            fontSize: 16,
            color: colors.text,
            outlineWidth: 0,
          }}
        />
        <Button
          label={t('scanner.search')}
          variant="primary"
          height={48}
          fontSize={15}
          disabled={digits.length < 8}
          onPress={submit}
        />
      </View>
    </View>
  );
}

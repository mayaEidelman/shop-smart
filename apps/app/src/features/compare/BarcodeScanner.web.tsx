import { colors, IconButton, Text } from '@app/ui';
import { Modal, Pressable, View } from 'react-native';

import { t } from '@/i18n';

import type { BarcodeScannerProps } from './BarcodeScanner.native';
import { ManualBarcodeEntry } from './ManualBarcodeEntry';

/**
 * Web: no camera scanning yet, so the user types the barcode number.
 * (CLAUDE.md: "on web, type the barcode or use the webcam if available".)
 */
export function BarcodeScanner({ visible, onClose, onScanned }: BarcodeScannerProps) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable
        accessibilityLabel={t('scanner.close')}
        onPress={onClose}
        style={{
          flex: 1,
          backgroundColor: 'rgba(21,32,26,0.45)',
          alignItems: 'center',
          justifyContent: 'center',
          padding: 16,
        }}
      >
        {/* Stop taps inside the card from closing it. */}
        <Pressable
          onPress={() => undefined}
          style={{
            width: '100%',
            maxWidth: 440,
            padding: 20,
            borderRadius: 18,
            backgroundColor: colors.surface,
            gap: 12,
          }}
        >
          <View
            style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}
          >
            <Text accessibilityRole="header" size={18} weight={700}>
              {t('scanner.title')}
            </Text>
            <IconButton icon="close" accessibilityLabel={t('scanner.close')} onPress={onClose} />
          </View>
          <ManualBarcodeEntry onSubmit={onScanned} />
        </Pressable>
      </Pressable>
    </Modal>
  );
}

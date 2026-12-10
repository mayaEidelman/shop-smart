import { Button, colors, IconButton, Text } from '@app/ui';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useRef } from 'react';
import { Modal, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { t } from '@/i18n';

import { ManualBarcodeEntry } from './ManualBarcodeEntry';

export type BarcodeScannerProps = {
  visible: boolean;
  onClose: () => void;
  onScanned: (barcode: string) => void;
};

/** iOS and Android: scan with the camera, or type the number. */
export function BarcodeScanner({ visible, onClose, onScanned }: BarcodeScannerProps) {
  const insets = useSafeAreaInsets();
  const [permission, requestPermission] = useCameraPermissions();
  // The camera reports the same code many times a second; take the first one.
  const handled = useRef(false);

  const finish = (barcode: string) => {
    if (handled.current) return;
    handled.current = true;
    onScanned(barcode);
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="fullScreen"
      onShow={() => {
        handled.current = false;
      }}
      onRequestClose={onClose}
    >
      <View style={{ flex: 1, backgroundColor: colors.text, paddingTop: insets.top }}>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingHorizontal: 12,
          }}
        >
          <Text accessibilityRole="header" size={17} weight={600} color="onDark">
            {t('scanner.title')}
          </Text>
          <View style={{ backgroundColor: colors.surface, borderRadius: 22 }}>
            <IconButton icon="close" accessibilityLabel={t('scanner.close')} onPress={onClose} />
          </View>
        </View>

        <View style={{ flex: 1, margin: 16, borderRadius: 18, overflow: 'hidden' }}>
          {permission?.granted ? (
            <CameraView
              style={{ flex: 1 }}
              facing="back"
              barcodeScannerSettings={{ barcodeTypes: ['ean13', 'ean8', 'upc_a', 'upc_e'] }}
              onBarcodeScanned={(result) => finish(result.data)}
            />
          ) : (
            <View
              style={{
                flex: 1,
                alignItems: 'center',
                justifyContent: 'center',
                gap: 16,
                padding: 24,
                backgroundColor: '#24302A',
              }}
            >
              <Text size={15} color="onDark" style={{ textAlign: 'center' }}>
                {t('scanner.permission')}
              </Text>
              <Button
                label={t('scanner.allow')}
                variant="primary"
                height={48}
                fontSize={15}
                onPress={() => void requestPermission()}
              />
            </View>
          )}
        </View>

        <Text size={14} color="onDark" style={{ textAlign: 'center', opacity: 0.85 }}>
          {t('scanner.hint')}
        </Text>

        <View
          style={{
            margin: 16,
            marginBottom: Math.max(insets.bottom, 16),
            padding: 16,
            borderRadius: 16,
            backgroundColor: colors.surface,
          }}
        >
          <ManualBarcodeEntry onSubmit={finish} />
        </View>
      </View>
    </Modal>
  );
}

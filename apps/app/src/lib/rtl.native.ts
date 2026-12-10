import { I18nManager } from 'react-native';

// Native builds start in RTL through the expo-localization plugin (app.json, forcesRTL).
// This covers Expo Go and dev clients, where the plugin hasn't run: it takes effect after a reload.
if (!I18nManager.isRTL) {
  I18nManager.allowRTL(true);
  I18nManager.forceRTL(true);
}

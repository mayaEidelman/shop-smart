import type { ExpoConfig } from 'expo/config';

// The app name and domain are still an open decision (docs/PLAN.md, "Open decisions").
// Change the name, slug, scheme and bundle ids together once they are chosen.
const BUNDLE_ID = 'com.shopsmart.app';

const config: ExpoConfig = {
  name: 'Shop Smart',
  slug: 'shop-smart',
  version: '0.1.0',
  scheme: 'shopsmart',
  orientation: 'default',
  userInterfaceStyle: 'light',
  backgroundColor: '#F5F6F2',
  ios: {
    bundleIdentifier: BUNDLE_ID,
    supportsTablet: true,
  },
  android: {
    package: BUNDLE_ID,
  },
  web: {
    // A static site on a CDN: `expo export --platform web` writes it to dist/.
    output: 'single',
    bundler: 'metro',
    name: 'Shop Smart',
    lang: 'he',
    themeColor: '#1E6B45',
    backgroundColor: '#F5F6F2',
  },
  plugins: [
    'expo-router',
    'expo-font',
    ['expo-localization', { supportsRTL: true, forcesRTL: true }],
    [
      'expo-camera',
      {
        cameraPermission: 'המצלמה משמשת לסריקת ברקוד של מוצרים.',
        recordAudioAndroid: false,
      },
    ],
  ],
};

export default config;

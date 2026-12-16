import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'app.moonbook.writer',
  appName: 'Moonbook',
  webDir: 'dist',
  backgroundColor: '#171210',
  ios: { contentInset: 'never', scheme: 'Moonbook' },
  android: { allowMixedContent: false },
  plugins: {
    Keyboard: { resize: 'native', resizeOnFullScreen: true },
  },
};

export default config;

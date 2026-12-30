import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.clarity.budget',
  appName: 'Clarity 2.0',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
  },
};

export default config;

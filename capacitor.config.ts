import type { CapacitorConfig } from '@capacitor/cli'

const config: CapacitorConfig = {
  appId: 'az.finsoft.app',
  appName: 'FinSoft',
  // Produced by `npm run build:mobile` (vite --mode mobile); the web build in /dist is not used by the apps.
  webDir: 'dist-mobile',
  plugins: {
    SystemBars: {
      // The mobile entry sets viewport-fit=cover, so Android exposes --safe-area-inset-* CSS variables.
      initialViewportFitValueHint: 'cover',
      insetsHandling: 'css',
    },
  },
  android: {
    backgroundColor: '#f9f9ff',
  },
  ios: {
    backgroundColor: '#f2f2f7',
    contentInset: 'never',
  },
}

export default config

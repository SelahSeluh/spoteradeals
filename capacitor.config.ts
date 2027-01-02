import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.spoteradeals.app',
  appName: 'SpoteraDeals',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
    iosScheme: 'capacitor',
    errorPath: 'native-compatibility.html'
  },
  android: {
    // Capacitor 7 defaults to no inset adjustment. Android 16 cannot opt out of edge-to-edge.
    // Keep touch targets, the navigation bar and landscape cutouts inside the usable WebView.
    adjustMarginsForEdgeToEdge: 'force',
    // The app uses Tailwind 4 and a modern JavaScript bundle. Do not load it
    // into outdated WebViews (e.g. the factory Chromium 61 on Android 8).
    // OS support and supported WebView version are separate requirements.
    minWebViewVersion: 111
  },
  plugins: {
    // Scope native HTTP calls explicitly in nativeApiFetch; preserve WebView web semantics.
    CapacitorHttp: { enabled: false },
    CapacitorCookies: { enabled: false },
    SplashScreen: {
      launchAutoHide: true,
      launchShowDuration: 0,
      backgroundColor: '#FFFFFF'
    }
  }
};

export default config;

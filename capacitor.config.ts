import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.spoteradeals.app',
  appName: 'SpoteraDeals',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
    iosScheme: 'capacitor'
  },
  android: {
    // Capacitor 7 defaults to no inset adjustment. Android 16 cannot opt out of edge-to-edge.
    // Keep touch targets, the navigation bar and landscape cutouts inside the usable WebView.
    adjustMarginsForEdgeToEdge: 'force'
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

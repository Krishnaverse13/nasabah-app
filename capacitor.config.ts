import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.secore.nasabah',
  appName: 'Mobile Nasabah',
  webDir: 'dist',
  android: {
    // Izin koneksi HTTP (server bank memakai http://IP:8080 di jaringan lokal)
    allowMixedContent: true,
  },
  server: {
    androidScheme: 'https',
  },
};

export default config;

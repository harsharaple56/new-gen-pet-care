import { Platform } from 'react-native';

/**
 * Central runtime configuration for the mobile app.
 *
 * ──────────────────────────────────────────────────────────────────────────
 * HOW TO POINT THIS AT YOUR BACKEND
 * ──────────────────────────────────────────────────────────────────────────
 * The backend runs on port 4000 by default. The host depends on where the app
 * is running:
 *
 *   • Android emulator  -> http://10.0.2.2:4000   (10.0.2.2 maps to your PC)
 *   • iOS simulator     -> http://localhost:4000
 *   • Physical device   -> http://<YOUR-PC-LAN-IP>:4000   (e.g. 192.168.1.6)
 *
 * For a physical device, set DEV_LAN_IP below to the IPv4 address shown by
 * `ipconfig` (Windows) / `ifconfig` (macOS) — the same network as your phone.
 */

// 👉 Change this to your machine's LAN IP when testing on a physical device.
const DEV_LAN_IP = '192.168.1.6';

const PORT = 4000;

function resolveDevHost(): string {
  if (Platform.OS === 'android') return `http://10.0.2.2:${PORT}`;
  if (Platform.OS === 'ios') return `http://localhost:${PORT}`;
  // web runs in a browser on the same machine as the dev server
  if (Platform.OS === 'web') return `http://localhost:${PORT}`;
  // physical device fallback
  return `http://${DEV_LAN_IP}:${PORT}`;
}

const HOST = resolveDevHost();

export const env = {
  /** REST API base URL (includes the /api prefix). */
  API_BASE_URL: `${HOST}/api`,
  /** Socket.IO server URL (no /api prefix). */
  SOCKET_URL: HOST,
  /** Map provider passed to react-native-maps ('google' on Android, default on iOS). */
  MAP_PROVIDER: Platform.OS === 'android' ? 'google' : undefined,
};

/** SecureStore keys (kept in one place to avoid typos). */
export const STORAGE_KEYS = {
  accessToken: 'accessToken',
  currentUser: 'currentUser',
} as const;

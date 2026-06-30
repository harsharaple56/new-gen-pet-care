/**
 * Platform-aware secure storage.
 *
 * `expo-secure-store` is a native module and rejects on web, which would break
 * every API request (the auth interceptor reads the token on each call) and the
 * login flow (which persists the token). On web we fall back to `localStorage`;
 * on native we delegate to `expo-secure-store` so behavior is unchanged there.
 */
import { Platform } from 'react-native';
import * as ExpoSecureStore from 'expo-secure-store';

interface SecureStoreLike {
  getItemAsync(key: string): Promise<string | null>;
  setItemAsync(key: string, value: string): Promise<void>;
  deleteItemAsync(key: string): Promise<void>;
}

const webStore: SecureStoreLike = {
  async getItemAsync(key) {
    try {
      return window.localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  async setItemAsync(key, value) {
    try {
      window.localStorage.setItem(key, value);
    } catch {
      /* ignore quota/availability errors in preview */
    }
  },
  async deleteItemAsync(key) {
    try {
      window.localStorage.removeItem(key);
    } catch {
      /* ignore */
    }
  },
};

export const SecureStore: SecureStoreLike =
  Platform.OS === 'web' ? webStore : ExpoSecureStore;

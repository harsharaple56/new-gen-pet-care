import { api, SecureStore, STORAGE_KEYS, unwrap } from './api';
import type {
  AuthCredentials,
  AuthResult,
  RegisterPayload,
  SendOtpResult,
  VerifyOtpResult,
} from '../types/auth';
import type { ApiUser } from '../types/user';

export const authService = {
  async register(payload: RegisterPayload): Promise<AuthResult> {
    const result = await unwrap<AuthResult>(api.post('/auth/register', payload));
    await authService.persistSession(result);
    return result;
  },

  async login(payload: AuthCredentials): Promise<AuthResult> {
    const result = await unwrap<AuthResult>(api.post('/auth/login', payload));
    await authService.persistSession(result);
    return result;
  },

  sendOtp(phone: string): Promise<SendOtpResult> {
    return unwrap<SendOtpResult>(api.post('/auth/send-otp', { phone }));
  },

  verifyOtp(phone: string, otpCode: string): Promise<VerifyOtpResult> {
    return unwrap<VerifyOtpResult>(api.post('/auth/verify-otp', { phone, otpCode }));
  },

  me(): Promise<ApiUser> {
    return unwrap<ApiUser>(api.get('/auth/me'));
  },

  async persistSession(result: AuthResult): Promise<void> {
    await SecureStore.setItemAsync(STORAGE_KEYS.accessToken, result.token);
    await SecureStore.setItemAsync(STORAGE_KEYS.currentUser, JSON.stringify(result.user));
  },

  async restoreSession(): Promise<{ token: string; user: ApiUser } | null> {
    const token = await SecureStore.getItemAsync(STORAGE_KEYS.accessToken);
    const userJson = await SecureStore.getItemAsync(STORAGE_KEYS.currentUser);
    if (!token || !userJson) return null;
    return { token, user: JSON.parse(userJson) as ApiUser };
  },

  async logout(): Promise<void> {
    // Best-effort server-side logout; never block local sign-out on a network error.
    try {
      await api.post('/auth/logout');
    } catch {
      /* ignore — the local session is cleared regardless */
    }
    await SecureStore.deleteItemAsync(STORAGE_KEYS.accessToken);
    await SecureStore.deleteItemAsync(STORAGE_KEYS.currentUser);
  },
};

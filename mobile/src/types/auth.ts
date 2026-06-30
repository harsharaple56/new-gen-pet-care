import type { ApiUser } from './user';

export interface AuthCredentials {
  email: string;
  password: string;
}

export interface RegisterPayload {
  fullName: string;
  email: string;
  password: string;
  phone?: string;
}

export interface AuthResult {
  user: ApiUser;
  token: string;
}

export interface SendOtpResult {
  devOtp?: string;
}

export interface VerifyOtpResult {
  verified: true;
}

import { z } from 'zod';

export const registerSchema = z.object({
  fullName: z.string().min(2, 'Full name is too short').max(80),
  email: z.string().email('Invalid email'),
  phone: z.string().min(6).max(20).optional(),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export const loginSchema = z.object({
  email: z.string().email('Invalid email'),
  password: z.string().min(1, 'Password is required'),
});

export const sendOtpSchema = z.object({
  phone: z.string().min(6, 'Phone is required').max(20),
});

export const verifyOtpSchema = z.object({
  phone: z.string().min(6).max(20),
  otpCode: z.string().min(4).max(8),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type SendOtpInput = z.infer<typeof sendOtpSchema>;
export type VerifyOtpInput = z.infer<typeof verifyOtpSchema>;

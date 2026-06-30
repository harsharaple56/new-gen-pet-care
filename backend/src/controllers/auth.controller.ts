import type { Request, Response } from 'express';
import { authService } from '../services/auth.service';
import { asyncHandler } from '../utils/asyncHandler';
import { sendSuccess } from '../utils/apiResponse';
import { AppError } from '../utils/AppError';

export const authController = {
  register: asyncHandler(async (req: Request, res: Response) => {
    const result = await authService.register(req.body);
    sendSuccess(res, result, 'Account created', 201);
  }),

  login: asyncHandler(async (req: Request, res: Response) => {
    const result = await authService.login(req.body);
    sendSuccess(res, result, 'Logged in');
  }),

  sendOtp: asyncHandler(async (req: Request, res: Response) => {
    const result = await authService.sendOtp(req.body.phone);
    sendSuccess(res, result, 'OTP sent');
  }),

  verifyOtp: asyncHandler(async (req: Request, res: Response) => {
    const result = await authService.verifyOtp(req.body.phone, req.body.otpCode);
    sendSuccess(res, result, 'OTP verified');
  }),

  logout: asyncHandler(async (_req: Request, res: Response) => {
    // Stateless JWT: the client clears its stored token. Endpoint exists for symmetry.
    sendSuccess(res, { success: true }, 'Logged out');
  }),

  me: asyncHandler(async (req: Request, res: Response) => {
    if (!req.user) throw AppError.unauthorized();
    const user = await authService.me(req.user.userId);
    sendSuccess(res, user, 'OK');
  }),
};

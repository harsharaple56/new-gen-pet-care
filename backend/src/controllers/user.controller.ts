import type { Request, Response } from 'express';
import { userService } from '../services/user.service';
import { uploadService } from '../services/upload.service';
import { asyncHandler } from '../utils/asyncHandler';
import { sendSuccess } from '../utils/apiResponse';
import { AppError } from '../utils/AppError';

export const userController = {
  me: asyncHandler(async (req: Request, res: Response) => {
    const user = await userService.getProfile(req.user!.userId);
    sendSuccess(res, user, 'OK');
  }),

  updateProfile: asyncHandler(async (req: Request, res: Response) => {
    const user = await userService.updateProfile(req.user!.userId, req.body);
    sendSuccess(res, user, 'Profile updated');
  }),

  updateLocation: asyncHandler(async (req: Request, res: Response) => {
    const user = await userService.updateLocation(req.user!.userId, req.body);
    sendSuccess(res, user, 'Location updated');
  }),

  updateAvatar: asyncHandler(async (req: Request, res: Response) => {
    if (!req.file) throw AppError.badRequest('Avatar image is required');
    const url = await uploadService.resolveUrl(req.file);
    const user = await userService.updateAvatar(req.user!.userId, url);
    sendSuccess(res, user, 'Avatar updated');
  }),
};

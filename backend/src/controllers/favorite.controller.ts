import type { Request, Response } from 'express';
import { favoriteService } from '../services/favorite.service';
import { asyncHandler } from '../utils/asyncHandler';
import { sendSuccess } from '../utils/apiResponse';

export const favoriteController = {
  list: asyncHandler(async (req: Request, res: Response) => {
    const favorites = await favoriteService.list(req.user!.userId);
    sendSuccess(res, favorites, 'OK');
  }),

  add: asyncHandler(async (req: Request, res: Response) => {
    const fav = await favoriteService.add(req.user!.userId, req.body);
    sendSuccess(res, fav, 'Added to favorites', 201);
  }),

  toggle: asyncHandler(async (req: Request, res: Response) => {
    const result = await favoriteService.toggle(req.user!.userId, req.body);
    sendSuccess(res, result, 'OK');
  }),

  remove: asyncHandler(async (req: Request, res: Response) => {
    const result = await favoriteService.remove(req.user!.userId, req.params.id);
    sendSuccess(res, result, 'Removed from favorites');
  }),
};

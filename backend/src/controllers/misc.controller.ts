import type { Request, Response } from 'express';
import { reviewService } from '../services/review.service';
import { reportService } from '../services/report.service';
import { notificationService } from '../services/notification.service';
import { sellerService } from '../services/seller.service';
import { asyncHandler } from '../utils/asyncHandler';
import { sendSuccess } from '../utils/apiResponse';

export const reviewController = {
  list: asyncHandler(async (req: Request, res: Response) => {
    const reviews = await reviewService.list({
      shopId: req.query.shopId as string | undefined,
      petId: req.query.petId as string | undefined,
    });
    sendSuccess(res, reviews, 'OK');
  }),

  create: asyncHandler(async (req: Request, res: Response) => {
    const review = await reviewService.create(req.user!.userId, req.body);
    sendSuccess(res, review, 'Review submitted', 201);
  }),
};

export const reportController = {
  create: asyncHandler(async (req: Request, res: Response) => {
    const report = await reportService.create(req.user!.userId, req.body);
    sendSuccess(res, report, 'Report submitted', 201);
  }),

  myReports: asyncHandler(async (req: Request, res: Response) => {
    const reports = await reportService.myReports(req.user!.userId);
    sendSuccess(res, reports, 'OK');
  }),
};

export const notificationController = {
  list: asyncHandler(async (req: Request, res: Response) => {
    const items = await notificationService.list(req.user!.userId);
    sendSuccess(res, items, 'OK');
  }),

  markRead: asyncHandler(async (req: Request, res: Response) => {
    const item = await notificationService.markRead(req.user!.userId, req.params.id);
    sendSuccess(res, item, 'OK');
  }),

  markAllRead: asyncHandler(async (req: Request, res: Response) => {
    const result = await notificationService.markAllRead(req.user!.userId);
    sendSuccess(res, result, 'OK');
  }),
};

export const sellerController = {
  trustProfile: asyncHandler(async (req: Request, res: Response) => {
    const profile = await sellerService.getTrustProfile(req.params.sellerId);
    sendSuccess(res, profile, 'OK');
  }),
};

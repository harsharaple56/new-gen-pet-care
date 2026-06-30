import type { Request, Response } from 'express';
import {
  adminAuthService,
  adminChatService,
  adminDashboardService,
  adminNotificationService,
  adminPetService,
  adminReportService,
  adminReviewService,
  adminSettingsService,
  adminShopService,
  adminUserService,
} from '../services/admin.service';
import { asyncHandler } from '../utils/asyncHandler';
import { sendSuccess } from '../utils/apiResponse';

export const adminController = {
  // Auth
  login: asyncHandler(async (req: Request, res: Response) => {
    const result = await adminAuthService.login(req.body);
    sendSuccess(res, result, 'Logged in');
  }),
  me: asyncHandler(async (req: Request, res: Response) => {
    const user = await adminAuthService.me(req.user!.userId);
    sendSuccess(res, user, 'OK');
  }),

  // Dashboard
  dashboard: asyncHandler(async (_req: Request, res: Response) => {
    const data = await adminDashboardService.summary();
    sendSuccess(res, data, 'OK');
  }),

  // Users
  listUsers: asyncHandler(async (req: Request, res: Response) => {
    const r = await adminUserService.list(req.query as never);
    sendSuccess(res, r.data, 'OK', 200, r.meta);
  }),
  getUser: asyncHandler(async (req: Request, res: Response) => {
    sendSuccess(res, await adminUserService.getById(req.params.id), 'OK');
  }),
  updateUser: asyncHandler(async (req: Request, res: Response) => {
    sendSuccess(res, await adminUserService.update(req.params.id, req.body), 'User updated');
  }),
  setUserRole: asyncHandler(async (req: Request, res: Response) => {
    sendSuccess(res, await adminUserService.setRole(req.params.id, req.body), 'Role updated');
  }),
  setUserStatus: asyncHandler(async (req: Request, res: Response) => {
    sendSuccess(res, await adminUserService.setStatus(req.params.id, req.body), 'Status updated');
  }),
  deleteUser: asyncHandler(async (req: Request, res: Response) => {
    sendSuccess(res, await adminUserService.remove(req.params.id, req.user!.userId), 'User deleted');
  }),

  // Pets
  listPets: asyncHandler(async (req: Request, res: Response) => {
    const r = await adminPetService.list(req.query as never);
    sendSuccess(res, r.data, 'OK', 200, r.meta);
  }),
  getPet: asyncHandler(async (req: Request, res: Response) => {
    sendSuccess(res, await adminPetService.getById(req.params.id), 'OK');
  }),
  setPetStatus: asyncHandler(async (req: Request, res: Response) => {
    sendSuccess(res, await adminPetService.setStatus(req.params.id, req.body), 'Status updated');
  }),
  updatePet: asyncHandler(async (req: Request, res: Response) => {
    sendSuccess(res, await adminPetService.update(req.params.id, req.body), 'Pet updated');
  }),
  deletePet: asyncHandler(async (req: Request, res: Response) => {
    sendSuccess(res, await adminPetService.remove(req.params.id), 'Pet deleted');
  }),

  // Shops
  listShops: asyncHandler(async (req: Request, res: Response) => {
    const r = await adminShopService.list(req.query as never);
    sendSuccess(res, r.data, 'OK', 200, r.meta);
  }),
  getShop: asyncHandler(async (req: Request, res: Response) => {
    sendSuccess(res, await adminShopService.getById(req.params.id), 'OK');
  }),
  setShopStatus: asyncHandler(async (req: Request, res: Response) => {
    sendSuccess(res, await adminShopService.setStatus(req.params.id, req.body), 'Status updated');
  }),
  verifyShop: asyncHandler(async (req: Request, res: Response) => {
    sendSuccess(res, await adminShopService.setVerify(req.params.id, req.body), 'Verification updated');
  }),
  updateShop: asyncHandler(async (req: Request, res: Response) => {
    sendSuccess(res, await adminShopService.update(req.params.id, req.body), 'Shop updated');
  }),
  deleteShop: asyncHandler(async (req: Request, res: Response) => {
    sendSuccess(res, await adminShopService.remove(req.params.id), 'Shop deleted');
  }),

  // Reports
  listReports: asyncHandler(async (req: Request, res: Response) => {
    const r = await adminReportService.list(req.query as never);
    sendSuccess(res, r.data, 'OK', 200, r.meta);
  }),
  getReport: asyncHandler(async (req: Request, res: Response) => {
    sendSuccess(res, await adminReportService.getById(req.params.id), 'OK');
  }),
  setReportStatus: asyncHandler(async (req: Request, res: Response) => {
    sendSuccess(res, await adminReportService.setStatus(req.params.id, req.body), 'Status updated');
  }),
  setReportNote: asyncHandler(async (req: Request, res: Response) => {
    sendSuccess(res, await adminReportService.setNote(req.params.id, req.body), 'Note saved');
  }),

  // Reviews
  listReviews: asyncHandler(async (req: Request, res: Response) => {
    const r = await adminReviewService.list(req.query as never);
    sendSuccess(res, r.data, 'OK', 200, r.meta);
  }),
  getReview: asyncHandler(async (req: Request, res: Response) => {
    sendSuccess(res, await adminReviewService.getById(req.params.id), 'OK');
  }),
  deleteReview: asyncHandler(async (req: Request, res: Response) => {
    sendSuccess(res, await adminReviewService.remove(req.params.id), 'Review deleted');
  }),

  // Chats
  listChats: asyncHandler(async (req: Request, res: Response) => {
    const r = await adminChatService.list(req.query as never);
    sendSuccess(res, r.data, 'OK', 200, r.meta);
  }),
  chatMessages: asyncHandler(async (req: Request, res: Response) => {
    sendSuccess(res, await adminChatService.messages(req.params.id), 'OK');
  }),

  // Notifications
  listNotifications: asyncHandler(async (req: Request, res: Response) => {
    const r = await adminNotificationService.list(req.query as never);
    sendSuccess(res, r.data, 'OK', 200, r.meta);
  }),
  createNotification: asyncHandler(async (req: Request, res: Response) => {
    sendSuccess(res, await adminNotificationService.create(req.body), 'Notification sent', 201);
  }),

  // Settings
  listSettings: asyncHandler(async (_req: Request, res: Response) => {
    sendSuccess(res, await adminSettingsService.list(), 'OK');
  }),
  updateSetting: asyncHandler(async (req: Request, res: Response) => {
    sendSuccess(res, await adminSettingsService.update(req.params.key, req.body), 'Setting saved');
  }),
};

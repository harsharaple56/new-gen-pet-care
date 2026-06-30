import { Router } from 'express';
import { adminController } from '../controllers/admin.controller';
import { authenticate } from '../middlewares/authenticate';
import { requireAdmin } from '../middlewares/requireAdmin';
import { adminAuthLimiter } from '../middlewares/rateLimit';
import { validate } from '../middlewares/validate';
import {
  adminLoginSchema,
  createNotificationSchema,
  listNotificationsQuerySchema,
  listPetsQuerySchema,
  listReportsQuerySchema,
  listReviewsQuerySchema,
  listShopsQuerySchema,
  listUsersQuerySchema,
  paginationQuerySchema,
  updatePetSchema,
  updatePetStatusSchema,
  updateReportNoteSchema,
  updateReportStatusSchema,
  updateSettingSchema,
  updateShopSchema,
  updateShopStatusSchema,
  updateUserRoleSchema,
  updateUserSchema,
  updateUserStatusSchema,
  verifyShopSchema,
} from '../validators/admin.validator';

const router = Router();

// Auth (public login, rate-limited)
router.post('/auth/login', adminAuthLimiter, validate(adminLoginSchema), adminController.login);

// Everything below requires an authenticated ADMIN
router.use(authenticate, requireAdmin);

router.get('/auth/me', adminController.me);
router.get('/dashboard', adminController.dashboard);

// Users
router.get('/users', validate(listUsersQuerySchema, 'query'), adminController.listUsers);
router.get('/users/:id', adminController.getUser);
router.patch('/users/:id', validate(updateUserSchema), adminController.updateUser);
router.patch('/users/:id/role', validate(updateUserRoleSchema), adminController.setUserRole);
router.patch('/users/:id/status', validate(updateUserStatusSchema), adminController.setUserStatus);
router.delete('/users/:id', adminController.deleteUser);

// Pets
router.get('/pets', validate(listPetsQuerySchema, 'query'), adminController.listPets);
router.get('/pets/:id', adminController.getPet);
router.patch('/pets/:id', validate(updatePetSchema), adminController.updatePet);
router.patch('/pets/:id/status', validate(updatePetStatusSchema), adminController.setPetStatus);
router.delete('/pets/:id', adminController.deletePet);

// Shops
router.get('/shops', validate(listShopsQuerySchema, 'query'), adminController.listShops);
router.get('/shops/:id', adminController.getShop);
router.patch('/shops/:id', validate(updateShopSchema), adminController.updateShop);
router.patch('/shops/:id/status', validate(updateShopStatusSchema), adminController.setShopStatus);
router.patch('/shops/:id/verify', validate(verifyShopSchema), adminController.verifyShop);
router.delete('/shops/:id', adminController.deleteShop);

// Reports
router.get('/reports', validate(listReportsQuerySchema, 'query'), adminController.listReports);
router.get('/reports/:id', adminController.getReport);
router.patch('/reports/:id/status', validate(updateReportStatusSchema), adminController.setReportStatus);
router.patch('/reports/:id/note', validate(updateReportNoteSchema), adminController.setReportNote);

// Reviews
router.get('/reviews', validate(listReviewsQuerySchema, 'query'), adminController.listReviews);
router.get('/reviews/:id', adminController.getReview);
router.delete('/reviews/:id', adminController.deleteReview);

// Chats
router.get('/chats', validate(paginationQuerySchema, 'query'), adminController.listChats);
router.get('/chats/:id/messages', adminController.chatMessages);

// Notifications
router.get('/notifications', validate(listNotificationsQuerySchema, 'query'), adminController.listNotifications);
router.post('/notifications', validate(createNotificationSchema), adminController.createNotification);

// Settings
router.get('/settings', adminController.listSettings);
router.patch('/settings/:key', validate(updateSettingSchema), adminController.updateSetting);

export default router;

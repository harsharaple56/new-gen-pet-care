import { Router } from 'express';
import {
  notificationController,
  reportController,
  reviewController,
  sellerController,
} from '../controllers/misc.controller';
import { chatController } from '../controllers/chat.controller';
import { authenticate } from '../middlewares/authenticate';
import { validate } from '../middlewares/validate';
import { createReportSchema, createReviewSchema } from '../validators/misc.validator';

const reviewRouter = Router();
reviewRouter.get('/', reviewController.list);
reviewRouter.post('/', authenticate, validate(createReviewSchema), reviewController.create);

const reportRouter = Router();
reportRouter.use(authenticate);
reportRouter.post('/', validate(createReportSchema), reportController.create);
reportRouter.get('/my-reports', reportController.myReports);

const notificationRouter = Router();
notificationRouter.use(authenticate);
notificationRouter.get('/', notificationController.list);
notificationRouter.patch('/read-all', notificationController.markAllRead);
notificationRouter.patch('/:id/read', notificationController.markRead);

const sellerRouter = Router();
sellerRouter.get('/:sellerId/trust-profile', sellerController.trustProfile);

// PATCH /api/messages/:id/read lives here for the flat path in the spec.
const messageRouter = Router();
messageRouter.use(authenticate);
messageRouter.patch('/:id/read', chatController.markRead);

export { reviewRouter, reportRouter, notificationRouter, sellerRouter, messageRouter };

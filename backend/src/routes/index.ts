import { Router } from 'express';
import authRoutes from './auth.routes';
import userRoutes from './user.routes';
import petRoutes from './pet.routes';
import shopRoutes from './shop.routes';
import favoriteRoutes from './favorite.routes';
import chatRoutes from './chat.routes';
import adminRoutes from './admin.routes';
import {
  messageRouter,
  notificationRouter,
  reportRouter,
  reviewRouter,
  sellerRouter,
} from './misc.routes';

const router = Router();

router.get('/health', (_req, res) => res.json({ success: true, message: 'API healthy' }));

router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/pets', petRoutes);
router.use('/shops', shopRoutes);
router.use('/favorites', favoriteRoutes);
router.use('/chats', chatRoutes);
router.use('/messages', messageRouter);
router.use('/reviews', reviewRouter);
router.use('/reports', reportRouter);
router.use('/notifications', notificationRouter);
router.use('/sellers', sellerRouter);
router.use('/admin', adminRoutes);

export default router;

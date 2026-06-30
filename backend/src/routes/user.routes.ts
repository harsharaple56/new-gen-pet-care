import { Router } from 'express';
import { userController } from '../controllers/user.controller';
import { authenticate } from '../middlewares/authenticate';
import { upload } from '../middlewares/upload';
import { validate } from '../middlewares/validate';
import { updateLocationSchema, updateProfileSchema } from '../validators/user.validator';

const router = Router();

router.use(authenticate);

router.get('/me', userController.me);
router.patch('/profile', validate(updateProfileSchema), userController.updateProfile);
router.patch('/location', validate(updateLocationSchema), userController.updateLocation);
router.patch('/avatar', upload.single('image'), userController.updateAvatar);

export default router;

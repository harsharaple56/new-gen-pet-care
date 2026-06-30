import { Router } from 'express';
import { shopController } from '../controllers/shop.controller';
import { authenticate } from '../middlewares/authenticate';
import { upload } from '../middlewares/upload';
import { validate } from '../middlewares/validate';
import {
  createServiceSchema,
  createShopSchema,
  listShopsQuerySchema,
  updateServiceSchema,
  updateShopSchema,
} from '../validators/shop.validator';

const router = Router();

router.get('/', validate(listShopsQuerySchema, 'query'), shopController.list);
router.get('/my-shop', authenticate, shopController.myShop);
router.get('/:id', shopController.getById);

router.post('/', authenticate, validate(createShopSchema), shopController.create);
router.patch('/:id', authenticate, validate(updateShopSchema), shopController.update);
router.delete('/:id', authenticate, shopController.remove);

router.post('/:id/images', authenticate, upload.array('images', 8), shopController.uploadImages);
router.post('/:id/services', authenticate, validate(createServiceSchema), shopController.addService);
router.patch('/:id/services/:serviceId', authenticate, validate(updateServiceSchema), shopController.updateService);
router.delete('/:id/services/:serviceId', authenticate, shopController.removeService);

export default router;

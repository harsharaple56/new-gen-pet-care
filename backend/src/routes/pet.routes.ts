import { Router } from 'express';
import { petController } from '../controllers/pet.controller';
import { authenticate } from '../middlewares/authenticate';
import { upload } from '../middlewares/upload';
import { validate } from '../middlewares/validate';
import {
  createPetSchema,
  listPetsQuerySchema,
  updatePetSchema,
  updatePetStatusSchema,
} from '../validators/pet.validator';

const router = Router();

// Public reads
router.get('/', validate(listPetsQuerySchema, 'query'), petController.list);

// Protected (must precede '/:id')
router.get('/my-listings', authenticate, petController.myListings);

router.get('/:id', petController.getById);

router.post('/', authenticate, validate(createPetSchema), petController.create);
router.patch('/:id', authenticate, validate(updatePetSchema), petController.update);
router.delete('/:id', authenticate, petController.remove);
router.patch('/:id/status', authenticate, validate(updatePetStatusSchema), petController.updateStatus);
router.post('/:id/images', authenticate, upload.array('images', 8), petController.uploadImages);

export default router;

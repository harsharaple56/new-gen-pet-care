import { Router } from 'express';
import { favoriteController } from '../controllers/favorite.controller';
import { authenticate } from '../middlewares/authenticate';
import { validate } from '../middlewares/validate';
import { toggleFavoriteSchema } from '../validators/favorite.validator';

const router = Router();

router.use(authenticate);

router.get('/', favoriteController.list);
router.post('/', validate(toggleFavoriteSchema), favoriteController.add);
router.post('/toggle', validate(toggleFavoriteSchema), favoriteController.toggle);
router.delete('/:id', favoriteController.remove);

export default router;

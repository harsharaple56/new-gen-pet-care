import { Router } from 'express';
import { chatController } from '../controllers/chat.controller';
import { authenticate } from '../middlewares/authenticate';
import { validate } from '../middlewares/validate';
import { createChatSchema, sendMessageSchema } from '../validators/chat.validator';

const router = Router();

router.use(authenticate);

router.get('/', chatController.list);
router.post('/', validate(createChatSchema), chatController.create);
router.get('/:id/messages', chatController.messages);
router.post('/:id/messages', validate(sendMessageSchema), chatController.sendMessage);

export default router;

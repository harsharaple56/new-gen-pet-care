import type { Request, Response } from 'express';
import { chatService } from '../services/chat.service';
import { asyncHandler } from '../utils/asyncHandler';
import { sendSuccess } from '../utils/apiResponse';

export const chatController = {
  list: asyncHandler(async (req: Request, res: Response) => {
    const chats = await chatService.listForUser(req.user!.userId);
    sendSuccess(res, chats, 'OK');
  }),

  create: asyncHandler(async (req: Request, res: Response) => {
    const chat = await chatService.getOrCreate(req.user!.userId, req.body);
    sendSuccess(res, chat, 'OK', 201);
  }),

  messages: asyncHandler(async (req: Request, res: Response) => {
    const messages = await chatService.messages(req.params.id, req.user!.userId);
    sendSuccess(res, messages, 'OK');
  }),

  sendMessage: asyncHandler(async (req: Request, res: Response) => {
    const message = await chatService.sendMessage(req.params.id, req.user!.userId, req.body);
    sendSuccess(res, message, 'Message sent', 201);
  }),

  markRead: asyncHandler(async (req: Request, res: Response) => {
    const message = await chatService.markRead(req.params.id);
    sendSuccess(res, message, 'Message marked read');
  }),
};

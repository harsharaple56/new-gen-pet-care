import type { Request, Response } from 'express';
import { shopService } from '../services/shop.service';
import { uploadService } from '../services/upload.service';
import { asyncHandler } from '../utils/asyncHandler';
import { sendSuccess } from '../utils/apiResponse';
import { AppError } from '../utils/AppError';
import type { ListShopsQuery } from '../validators/shop.validator';

export const shopController = {
  list: asyncHandler(async (req: Request, res: Response) => {
    const q = req.query as unknown as ListShopsQuery;
    const result = await shopService.list(q);
    sendSuccess(res, result.items, 'OK', 200, {
      total: result.total,
      page: result.page,
      limit: result.limit,
      totalPages: Math.ceil(result.total / result.limit),
    });
  }),

  myShop: asyncHandler(async (req: Request, res: Response) => {
    const shop = await shopService.myShop(req.user!.userId);
    sendSuccess(res, shop, 'OK');
  }),

  getById: asyncHandler(async (req: Request, res: Response) => {
    const shop = await shopService.getById(req.params.id);
    sendSuccess(res, shop, 'OK');
  }),

  create: asyncHandler(async (req: Request, res: Response) => {
    const shop = await shopService.create(req.user!.userId, req.body);
    sendSuccess(res, shop, 'Shop registered', 201);
  }),

  update: asyncHandler(async (req: Request, res: Response) => {
    const shop = await shopService.update(req.params.id, req.user!.userId, req.body);
    sendSuccess(res, shop, 'Shop updated');
  }),

  remove: asyncHandler(async (req: Request, res: Response) => {
    const result = await shopService.remove(req.params.id, req.user!.userId);
    sendSuccess(res, result, 'Shop deleted');
  }),

  uploadImages: asyncHandler(async (req: Request, res: Response) => {
    const files = req.files as Express.Multer.File[] | undefined;
    if (!files || files.length === 0) throw AppError.badRequest('At least one image is required');
    const urls = await uploadService.resolveMany(files);
    const shop = await shopService.addImages(req.params.id, req.user!.userId, urls);
    sendSuccess(res, shop, 'Images uploaded', 201);
  }),

  addService: asyncHandler(async (req: Request, res: Response) => {
    const service = await shopService.addService(req.params.id, req.user!.userId, req.body);
    sendSuccess(res, service, 'Service added', 201);
  }),

  updateService: asyncHandler(async (req: Request, res: Response) => {
    const service = await shopService.updateService(
      req.params.id,
      req.params.serviceId,
      req.user!.userId,
      req.body,
    );
    sendSuccess(res, service, 'Service updated');
  }),

  removeService: asyncHandler(async (req: Request, res: Response) => {
    const result = await shopService.removeService(req.params.id, req.params.serviceId, req.user!.userId);
    sendSuccess(res, result, 'Service removed');
  }),
};

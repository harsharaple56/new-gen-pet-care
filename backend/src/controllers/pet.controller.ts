import type { Request, Response } from 'express';
import { petService } from '../services/pet.service';
import { uploadService } from '../services/upload.service';
import { asyncHandler } from '../utils/asyncHandler';
import { sendSuccess } from '../utils/apiResponse';
import { AppError } from '../utils/AppError';
import type { ListPetsQuery } from '../validators/pet.validator';

export const petController = {
  list: asyncHandler(async (req: Request, res: Response) => {
    const q = req.query as unknown as ListPetsQuery;
    const result = await petService.list(q);
    sendSuccess(res, result.items, 'OK', 200, {
      total: result.total,
      page: result.page,
      limit: result.limit,
      totalPages: Math.ceil(result.total / result.limit),
    });
  }),

  myListings: asyncHandler(async (req: Request, res: Response) => {
    const pets = await petService.myListings(req.user!.userId);
    sendSuccess(res, pets, 'OK');
  }),

  getById: asyncHandler(async (req: Request, res: Response) => {
    const pet = await petService.getById(req.params.id);
    sendSuccess(res, pet, 'OK');
  }),

  create: asyncHandler(async (req: Request, res: Response) => {
    const pet = await petService.create(req.user!.userId, req.body);
    sendSuccess(res, pet, 'Listing created', 201);
  }),

  update: asyncHandler(async (req: Request, res: Response) => {
    const pet = await petService.update(req.params.id, req.user!.userId, req.body);
    sendSuccess(res, pet, 'Listing updated');
  }),

  remove: asyncHandler(async (req: Request, res: Response) => {
    const result = await petService.remove(req.params.id, req.user!.userId);
    sendSuccess(res, result, 'Listing deleted');
  }),

  updateStatus: asyncHandler(async (req: Request, res: Response) => {
    const pet = await petService.updateStatus(req.params.id, req.user!.userId, req.body.status);
    sendSuccess(res, pet, 'Status updated');
  }),

  uploadImages: asyncHandler(async (req: Request, res: Response) => {
    const files = req.files as Express.Multer.File[] | undefined;
    if (!files || files.length === 0) throw AppError.badRequest('At least one image is required');
    const urls = await uploadService.resolveMany(files);
    const pet = await petService.addImages(req.params.id, req.user!.userId, urls);
    sendSuccess(res, pet, 'Images uploaded', 201);
  }),
};

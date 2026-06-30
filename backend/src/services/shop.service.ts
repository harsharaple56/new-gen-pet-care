import type { Prisma } from '@prisma/client';
import { prisma } from '../config/prisma';
import { shopRepository } from '../repositories/shop.repository';
import { AppError } from '../utils/AppError';
import { haversineKm } from '../utils/distance';
import type {
  CreateServiceInput,
  CreateShopInput,
  ListShopsQuery,
  UpdateShopInput,
} from '../validators/shop.validator';

function buildWhere(q: ListShopsQuery): Prisma.ShopWhereInput {
  const where: Prisma.ShopWhereInput = { status: 'ACTIVE' };
  if (q.verifiedOnly) where.isVerified = true;
  if (q.minRating != null) where.rating = { gte: q.minRating };
  if (q.city) where.city = { equals: q.city, mode: 'insensitive' };
  if (q.service) where.services = { some: { serviceName: { contains: q.service, mode: 'insensitive' } } };
  if (q.search) {
    where.OR = [
      { shopName: { contains: q.search, mode: 'insensitive' } },
      { description: { contains: q.search, mode: 'insensitive' } },
    ];
  }
  return where;
}

export const shopService = {
  async list(q: ListShopsQuery) {
    const where = buildWhere(q);
    const isGeo = q.lat != null && q.lng != null && q.radiusKm != null;
    const skip = isGeo ? 0 : (q.page - 1) * q.limit;
    const take = isGeo ? 500 : q.limit;

    const [rows, total] = await Promise.all([
      shopRepository.findMany(where, { rating: 'desc' }, skip, take),
      shopRepository.count(where),
    ]);

    if (!isGeo) return { items: rows, total, page: q.page, limit: q.limit };

    const withDistance = rows
      .filter((s) => s.latitude != null && s.longitude != null)
      .map((s) => ({
        ...s,
        distanceKm: haversineKm(q.lat as number, q.lng as number, s.latitude as number, s.longitude as number),
      }))
      .filter((s) => s.distanceKm <= (q.radiusKm as number))
      .sort((a, b) => a.distanceKm - b.distanceKm);

    const start = (q.page - 1) * q.limit;
    return { items: withDistance.slice(start, start + q.limit), total: withDistance.length, page: q.page, limit: q.limit };
  },

  async getById(id: string) {
    const shop = await shopRepository.findById(id);
    if (!shop) throw AppError.notFound('Shop not found');
    return shop;
  },

  async myShop(ownerId: string) {
    const shop = await shopRepository.findByOwner(ownerId);
    if (!shop) throw AppError.notFound('You have not registered a shop yet');
    return shop;
  },

  async create(ownerId: string, input: CreateShopInput) {
    const shop = await shopRepository.create({ ...input, owner: { connect: { id: ownerId } } });
    // Registering a shop promotes the user to SHOP_OWNER.
    await prisma.user.update({ where: { id: ownerId }, data: { role: 'SHOP_OWNER' } });
    return shop;
  },

  async update(shopId: string, userId: string, input: UpdateShopInput) {
    await this.assertOwner(shopId, userId);
    return shopRepository.update(shopId, input);
  },

  async remove(shopId: string, userId: string) {
    await this.assertOwner(shopId, userId);
    await shopRepository.delete(shopId);
    return { id: shopId };
  },

  async addImages(shopId: string, userId: string, urls: string[]) {
    const shop = await this.assertOwner(shopId, userId);
    await shopRepository.addImages(shopId, urls, shop.images.length);
    return shopRepository.findById(shopId);
  },

  async addService(shopId: string, userId: string, input: CreateServiceInput) {
    await this.assertOwner(shopId, userId);
    return prisma.shopService.create({ data: { ...input, shopId } });
  },

  async updateService(shopId: string, serviceId: string, userId: string, input: Partial<CreateServiceInput>) {
    await this.assertOwner(shopId, userId);
    return prisma.shopService.update({ where: { id: serviceId }, data: input });
  },

  async removeService(shopId: string, serviceId: string, userId: string) {
    await this.assertOwner(shopId, userId);
    await prisma.shopService.delete({ where: { id: serviceId } });
    return { id: serviceId };
  },

  async assertOwner(shopId: string, userId: string) {
    const shop = await shopRepository.findById(shopId);
    if (!shop) throw AppError.notFound('Shop not found');
    if (shop.ownerId !== userId) throw AppError.forbidden('You do not own this shop');
    return shop;
  },
};

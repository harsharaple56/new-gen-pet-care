import type { Prisma, PetStatus } from '@prisma/client';
import { petRepository } from '../repositories/pet.repository';
import { AppError } from '../utils/AppError';
import { haversineKm } from '../utils/distance';
import type { CreatePetInput, ListPetsQuery, UpdatePetInput } from '../validators/pet.validator';

function buildWhere(q: ListPetsQuery): Prisma.PetWhereInput {
  const where: Prisma.PetWhereInput = {};
  if (q.status) where.status = q.status;
  else where.status = 'ACTIVE';
  if (q.type) where.type = { equals: q.type, mode: 'insensitive' };
  if (q.breed) where.breed = { contains: q.breed, mode: 'insensitive' };
  if (q.gender) where.gender = q.gender;
  if (typeof q.vaccinated === 'boolean') where.vaccinated = q.vaccinated;
  if (q.city) where.city = { equals: q.city, mode: 'insensitive' };
  if (q.state) where.state = { equals: q.state, mode: 'insensitive' };
  if (q.minPrice != null || q.maxPrice != null) {
    where.price = {};
    if (q.minPrice != null) where.price.gte = q.minPrice;
    if (q.maxPrice != null) where.price.lte = q.maxPrice;
  }
  if (q.search) {
    where.OR = [
      { name: { contains: q.search, mode: 'insensitive' } },
      { breed: { contains: q.search, mode: 'insensitive' } },
      { description: { contains: q.search, mode: 'insensitive' } },
    ];
  }
  return where;
}

function buildOrderBy(sort: ListPetsQuery['sort']): Prisma.PetOrderByWithRelationInput {
  if (sort === 'priceAsc') return { price: 'asc' };
  if (sort === 'priceDesc') return { price: 'desc' };
  return { createdAt: 'desc' };
}

export const petService = {
  async list(q: ListPetsQuery) {
    const where = buildWhere(q);
    const orderBy = buildOrderBy(q.sort);

    // When filtering by radius we fetch a wider set then filter by distance in
    // memory (ready to swap for PostGIS ST_DWithin later).
    const isGeo = q.lat != null && q.lng != null && q.radiusKm != null;
    const skip = isGeo ? 0 : (q.page - 1) * q.limit;
    const take = isGeo ? 500 : q.limit;

    const [rows, total] = await Promise.all([
      petRepository.findMany(where, orderBy, skip, take),
      petRepository.count(where),
    ]);

    if (!isGeo) {
      return { items: rows, total, page: q.page, limit: q.limit };
    }

    const withDistance = rows
      .filter((p) => p.latitude != null && p.longitude != null)
      .map((p) => ({
        ...p,
        distanceKm: haversineKm(q.lat as number, q.lng as number, p.latitude as number, p.longitude as number),
      }))
      .filter((p) => p.distanceKm <= (q.radiusKm as number))
      .sort((a, b) => a.distanceKm - b.distanceKm);

    const start = (q.page - 1) * q.limit;
    const paged = withDistance.slice(start, start + q.limit);
    return { items: paged, total: withDistance.length, page: q.page, limit: q.limit };
  },

  async getById(id: string) {
    const pet = await petRepository.findById(id);
    if (!pet) throw AppError.notFound('Pet not found');
    await petRepository.incrementViews(id);
    return pet;
  },

  myListings(ownerId: string) {
    return petRepository.findMany({ ownerId }, { createdAt: 'desc' }, 0, 100);
  },

  create(ownerId: string, input: CreatePetInput) {
    const { ...rest } = input;
    return petRepository.create({ ...rest, owner: { connect: { id: ownerId } } });
  },

  async update(petId: string, userId: string, input: UpdatePetInput) {
    await this.assertOwner(petId, userId);
    return petRepository.update(petId, input);
  },

  async remove(petId: string, userId: string) {
    await this.assertOwner(petId, userId);
    await petRepository.delete(petId);
    return { id: petId };
  },

  async updateStatus(petId: string, userId: string, status: PetStatus) {
    await this.assertOwner(petId, userId);
    return petRepository.update(petId, { status });
  },

  async addImages(petId: string, userId: string, urls: string[]) {
    const pet = await this.assertOwner(petId, userId);
    const startOrder = pet.images.length;
    await petRepository.addImages(petId, urls, startOrder);
    return petRepository.findById(petId);
  },

  async assertOwner(petId: string, userId: string) {
    const pet = await petRepository.findById(petId);
    if (!pet) throw AppError.notFound('Pet not found');
    if (pet.ownerId !== userId) throw AppError.forbidden('You do not own this listing');
    return pet;
  },
};

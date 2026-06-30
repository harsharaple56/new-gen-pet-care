import type { Prisma } from '@prisma/client';
import { prisma } from '../config/prisma';
import { AppError } from '../utils/AppError';
import { comparePassword } from '../utils/password';
import { signToken } from '../utils/jwt';
import { publicUserSelect, type PublicUser } from '../repositories/selectors';
import type {
  AdminLoginInput,
  CreateNotificationInput,
  ListNotificationsQuery,
  ListPetsQuery,
  ListReportsQuery,
  ListReviewsQuery,
  ListShopsQuery,
  ListUsersQuery,
  PaginationQuery,
  UpdatePetInput,
  UpdatePetStatusInput,
  UpdateReportNoteInput,
  UpdateReportStatusInput,
  UpdateSettingInput,
  UpdateShopInput,
  UpdateShopStatusInput,
  UpdateUserInput,
  UpdateUserRoleInput,
  UpdateUserStatusInput,
  VerifyShopInput,
} from '../validators/admin.validator';

interface Page {
  page: number;
  limit: number;
}
function paginate(q: Page) {
  const page = q.page ?? 1;
  const limit = q.limit ?? 20;
  return { skip: (page - 1) * limit, take: limit, page, limit };
}
function meta(total: number, page: number, limit: number) {
  return { total, page, limit, totalPages: Math.ceil(total / limit) || 1 };
}

// ─────────────────────────── Auth ───────────────────────────
export const adminAuthService = {
  async login(input: AdminLoginInput): Promise<{ user: PublicUser; token: string }> {
    const user = await prisma.user.findUnique({ where: { email: input.email } });
    if (!user) throw AppError.unauthorized('Invalid email or password');
    const valid = await comparePassword(input.password, user.passwordHash);
    if (!valid) throw AppError.unauthorized('Invalid email or password');
    if (user.role !== 'ADMIN') throw AppError.forbidden('Admin access required');
    if (!user.isActive) throw AppError.forbidden('Account is deactivated');
    const publicUser = await prisma.user.findUnique({ where: { id: user.id }, select: publicUserSelect });
    const token = signToken({ userId: user.id, role: user.role, phone: user.phone, email: user.email });
    return { user: publicUser as PublicUser, token };
  },
  async me(userId: string): Promise<PublicUser> {
    const user = await prisma.user.findUnique({ where: { id: userId }, select: publicUserSelect });
    if (!user) throw AppError.notFound('User not found');
    return user;
  },
};

// ───────────────────────── Dashboard ─────────────────────────
export const adminDashboardService = {
  async summary() {
    const [
      totalUsers, totalPets, activePets, soldPets, pendingPets,
      totalShops, verifiedShops, pendingShops, totalReports, openReports,
      totalChats, totalReviews,
    ] = await Promise.all([
      prisma.user.count(),
      prisma.pet.count(),
      prisma.pet.count({ where: { status: 'ACTIVE' } }),
      prisma.pet.count({ where: { status: 'SOLD' } }),
      prisma.pet.count({ where: { status: 'PENDING_REVIEW' } }),
      prisma.shop.count(),
      prisma.shop.count({ where: { isVerified: true } }),
      prisma.shop.count({ where: { status: 'PENDING_REVIEW' } }),
      prisma.report.count(),
      prisma.report.count({ where: { status: 'OPEN' } }),
      prisma.chat.count(),
      prisma.review.count(),
    ]);

    const [recentUsers, recentPets, recentShops, recentReports] = await Promise.all([
      prisma.user.findMany({ take: 5, orderBy: { createdAt: 'desc' }, select: publicUserSelect }),
      prisma.pet.findMany({ take: 5, orderBy: { createdAt: 'desc' }, include: { owner: { select: { fullName: true } } } }),
      prisma.shop.findMany({ take: 5, orderBy: { createdAt: 'desc' } }),
      prisma.report.findMany({ take: 5, orderBy: { createdAt: 'desc' } }),
    ]);

    const petStatusChart = await prisma.pet.groupBy({ by: ['status'], _count: { _all: true } });
    const reportStatusChart = await prisma.report.groupBy({ by: ['status'], _count: { _all: true } });

    return {
      counts: {
        totalUsers, totalPets, activePets, soldPets, pendingPets,
        totalShops, verifiedShops, pendingShops, totalReports, openReports,
        totalChats, totalReviews,
      },
      charts: {
        petStatus: petStatusChart.map((r) => ({ name: r.status, value: r._count._all })),
        shopVerification: [
          { name: 'Verified', value: verifiedShops },
          { name: 'Unverified', value: totalShops - verifiedShops },
        ],
        reportStatus: reportStatusChart.map((r) => ({ name: r.status, value: r._count._all })),
      },
      recentUsers, recentPets, recentShops, recentReports,
    };
  },
};

// ─────────────────────────── Users ───────────────────────────
export const adminUserService = {
  async list(q: ListUsersQuery) {
    const { skip, take, page, limit } = paginate(q);
    const where: Prisma.UserWhereInput = {};
    if (q.search) {
      where.OR = [
        { fullName: { contains: q.search, mode: 'insensitive' } },
        { email: { contains: q.search, mode: 'insensitive' } },
        { phone: { contains: q.search, mode: 'insensitive' } },
      ];
    }
    if (q.role) where.role = q.role;
    if (q.city) where.city = { contains: q.city, mode: 'insensitive' };
    if (q.state) where.state = { contains: q.state, mode: 'insensitive' };
    if (q.verified) where.isEmailVerified = q.verified === 'true';
    const [data, total] = await Promise.all([
      prisma.user.findMany({ where, skip, take, orderBy: { createdAt: 'desc' }, select: publicUserSelect }),
      prisma.user.count({ where }),
    ]);
    return { data, meta: meta(total, page, limit) };
  },
  async getById(id: string) {
    const user = await prisma.user.findUnique({
      where: { id },
      select: { ...publicUserSelect, pets: true, shops: true, trustProfile: true, reportsAgainst: true },
    });
    if (!user) throw AppError.notFound('User not found');
    return user;
  },
  async update(id: string, input: UpdateUserInput) {
    await this.assertExists(id);
    return prisma.user.update({ where: { id }, data: input, select: publicUserSelect });
  },
  async setRole(id: string, input: UpdateUserRoleInput) {
    await this.assertExists(id);
    return prisma.user.update({ where: { id }, data: { role: input.role }, select: publicUserSelect });
  },
  async setStatus(id: string, input: UpdateUserStatusInput) {
    await this.assertExists(id);
    return prisma.user.update({ where: { id }, data: { isActive: input.isActive }, select: publicUserSelect });
  },
  async remove(id: string, adminId: string) {
    if (id === adminId) throw AppError.badRequest('You cannot delete your own account');
    await this.assertExists(id);
    await prisma.user.delete({ where: { id } });
    return { id };
  },
  async assertExists(id: string) {
    const u = await prisma.user.findUnique({ where: { id }, select: { id: true } });
    if (!u) throw AppError.notFound('User not found');
  },
};

// ─────────────────────────── Pets ───────────────────────────
export const adminPetService = {
  async list(q: ListPetsQuery) {
    const { skip, take, page, limit } = paginate(q);
    const where: Prisma.PetWhereInput = {};
    if (q.search) {
      where.OR = [
        { name: { contains: q.search, mode: 'insensitive' } },
        { type: { contains: q.search, mode: 'insensitive' } },
        { breed: { contains: q.search, mode: 'insensitive' } },
        { city: { contains: q.search, mode: 'insensitive' } },
      ];
    }
    if (q.status) where.status = q.status;
    if (q.gender) where.gender = q.gender;
    if (q.ownerId) where.ownerId = q.ownerId;
    if (q.vaccinated) where.vaccinated = q.vaccinated === 'true';
    if (q.minPrice != null || q.maxPrice != null) {
      where.price = { gte: q.minPrice ?? 0, ...(q.maxPrice != null ? { lte: q.maxPrice } : {}) };
    }
    const [data, total] = await Promise.all([
      prisma.pet.findMany({ where, skip, take, orderBy: { createdAt: 'desc' }, include: { owner: { select: { fullName: true } } } }),
      prisma.pet.count({ where }),
    ]);
    return { data, meta: meta(total, page, limit) };
  },
  async getById(id: string) {
    const pet = await prisma.pet.findUnique({ where: { id }, include: { images: true, owner: { select: publicUserSelect }, reports: true } });
    if (!pet) throw AppError.notFound('Pet not found');
    return pet;
  },
  async setStatus(id: string, input: UpdatePetStatusInput) {
    await this.assertExists(id);
    return prisma.pet.update({ where: { id }, data: { status: input.status } });
  },
  async update(id: string, input: UpdatePetInput) {
    await this.assertExists(id);
    return prisma.pet.update({ where: { id }, data: input });
  },
  async remove(id: string) {
    await this.assertExists(id);
    await prisma.pet.delete({ where: { id } });
    return { id };
  },
  async assertExists(id: string) {
    const p = await prisma.pet.findUnique({ where: { id }, select: { id: true } });
    if (!p) throw AppError.notFound('Pet not found');
  },
};

// ─────────────────────────── Shops ───────────────────────────
export const adminShopService = {
  async list(q: ListShopsQuery) {
    const { skip, take, page, limit } = paginate(q);
    const where: Prisma.ShopWhereInput = {};
    if (q.search) {
      where.OR = [
        { shopName: { contains: q.search, mode: 'insensitive' } },
        { city: { contains: q.search, mode: 'insensitive' } },
        { services: { some: { serviceName: { contains: q.search, mode: 'insensitive' } } } },
      ];
    }
    if (q.status) where.status = q.status;
    if (q.verified) where.isVerified = q.verified === 'true';
    const [data, total] = await Promise.all([
      prisma.shop.findMany({ where, skip, take, orderBy: { createdAt: 'desc' }, include: { owner: { select: { fullName: true } } } }),
      prisma.shop.count({ where }),
    ]);
    return { data, meta: meta(total, page, limit) };
  },
  async getById(id: string) {
    const shop = await prisma.shop.findUnique({ where: { id }, include: { images: true, services: true, owner: { select: publicUserSelect }, reports: true } });
    if (!shop) throw AppError.notFound('Shop not found');
    return shop;
  },
  async setStatus(id: string, input: UpdateShopStatusInput) {
    await this.assertExists(id);
    return prisma.shop.update({ where: { id }, data: { status: input.status } });
  },
  async setVerify(id: string, input: VerifyShopInput) {
    await this.assertExists(id);
    return prisma.shop.update({ where: { id }, data: { isVerified: input.isVerified } });
  },
  async update(id: string, input: UpdateShopInput) {
    await this.assertExists(id);
    return prisma.shop.update({ where: { id }, data: input });
  },
  async remove(id: string) {
    await this.assertExists(id);
    await prisma.shop.delete({ where: { id } });
    return { id };
  },
  async assertExists(id: string) {
    const s = await prisma.shop.findUnique({ where: { id }, select: { id: true } });
    if (!s) throw AppError.notFound('Shop not found');
  },
};

// ─────────────────────────── Reports ───────────────────────────
export const adminReportService = {
  async list(q: ListReportsQuery) {
    const { skip, take, page, limit } = paginate(q);
    const where: Prisma.ReportWhereInput = {};
    if (q.status) where.status = q.status;
    if (q.reason) where.reason = { contains: q.reason, mode: 'insensitive' };
    if (q.entity === 'pet') where.petId = { not: null };
    if (q.entity === 'shop') where.shopId = { not: null };
    if (q.entity === 'user') where.targetUserId = { not: null };
    const [data, total] = await Promise.all([
      prisma.report.findMany({ where, skip, take, orderBy: { createdAt: 'desc' } }),
      prisma.report.count({ where }),
    ]);
    return { data, meta: meta(total, page, limit) };
  },
  async getById(id: string) {
    const report = await prisma.report.findUnique({
      where: { id },
      include: { reportedBy: { select: publicUserSelect }, targetUser: { select: publicUserSelect }, pet: true, shop: true },
    });
    if (!report) throw AppError.notFound('Report not found');
    return report;
  },
  async setStatus(id: string, input: UpdateReportStatusInput) {
    await this.assertExists(id);
    return prisma.report.update({ where: { id }, data: { status: input.status } });
  },
  async setNote(id: string, input: UpdateReportNoteInput) {
    await this.assertExists(id);
    return prisma.report.update({ where: { id }, data: { adminNote: input.adminNote } });
  },
  async assertExists(id: string) {
    const r = await prisma.report.findUnique({ where: { id }, select: { id: true } });
    if (!r) throw AppError.notFound('Report not found');
  },
};

// ─────────────────────────── Reviews ───────────────────────────
export const adminReviewService = {
  async list(q: ListReviewsQuery) {
    const { skip, take, page, limit } = paginate(q);
    const where: Prisma.ReviewWhereInput = {};
    if (q.minRating) where.rating = { gte: q.minRating };
    if (q.search) where.comment = { contains: q.search, mode: 'insensitive' };
    const [data, total] = await Promise.all([
      prisma.review.findMany({ where, skip, take, orderBy: { createdAt: 'desc' }, include: { user: { select: { fullName: true } }, shop: { select: { shopName: true } } } }),
      prisma.review.count({ where }),
    ]);
    return { data, meta: meta(total, page, limit) };
  },
  async getById(id: string) {
    const review = await prisma.review.findUnique({ where: { id }, include: { user: { select: publicUserSelect }, shop: true, pet: true } });
    if (!review) throw AppError.notFound('Review not found');
    return review;
  },
  async remove(id: string) {
    const r = await prisma.review.findUnique({ where: { id }, select: { id: true } });
    if (!r) throw AppError.notFound('Review not found');
    await prisma.review.delete({ where: { id } });
    return { id };
  },
};

// ─────────────────────────── Chats ───────────────────────────
export const adminChatService = {
  async list(q: PaginationQuery) {
    const { skip, take, page, limit } = paginate(q);
    const where: Prisma.ChatWhereInput = {};
    if (q.search) {
      where.OR = [
        { sender: { fullName: { contains: q.search, mode: 'insensitive' } } },
        { receiver: { fullName: { contains: q.search, mode: 'insensitive' } } },
      ];
    }
    const [data, total] = await Promise.all([
      prisma.chat.findMany({ where, skip, take, orderBy: { updatedAt: 'desc' }, include: { sender: { select: { fullName: true } }, receiver: { select: { fullName: true } } } }),
      prisma.chat.count({ where }),
    ]);
    return { data, meta: meta(total, page, limit) };
  },
  async messages(chatId: string) {
    const chat = await prisma.chat.findUnique({ where: { id: chatId }, select: { id: true } });
    if (!chat) throw AppError.notFound('Chat not found');
    return prisma.message.findMany({ where: { chatId }, orderBy: { createdAt: 'asc' } });
  },
};

// ─────────────────────────── Notifications ───────────────────────────
export const adminNotificationService = {
  async list(q: ListNotificationsQuery) {
    const { skip, take, page, limit } = paginate(q);
    const [data, total] = await Promise.all([
      prisma.notification.findMany({ skip, take, orderBy: { createdAt: 'desc' } }),
      prisma.notification.count(),
    ]);
    return { data, meta: meta(total, page, limit) };
  },
  async getById(id: string) {
    const n = await prisma.notification.findUnique({ where: { id } });
    if (!n) throw AppError.notFound('Notification not found');
    return n;
  },
  async create(input: CreateNotificationInput) {
    let where: Prisma.UserWhereInput = {};
    if (input.targetType === 'ROLE') where = { role: input.targetRole };
    if (input.targetType === 'USER') where = { id: input.targetUserId };
    const targets = await prisma.user.findMany({ where, select: { id: true } });
    if (targets.length === 0) throw AppError.notFound('No target users found');
    await prisma.notification.createMany({
      data: targets.map((u) => ({ userId: u.id, title: input.title, body: input.body ?? null, type: input.type })),
    });
    return { sent: targets.length };
  },
};

// ─────────────────────────── Settings ───────────────────────────
export const adminSettingsService = {
  list() {
    return prisma.appSetting.findMany({ orderBy: { key: 'asc' } });
  },
  async update(key: string, input: UpdateSettingInput) {
    return prisma.appSetting.upsert({
      where: { key },
      update: { value: input.value, type: input.type ?? 'string' },
      create: { key, value: input.value, type: input.type ?? 'string' },
    });
  },
};

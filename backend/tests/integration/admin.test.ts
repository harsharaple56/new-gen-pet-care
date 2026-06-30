import request from 'supertest';
import type { Application } from 'express';
import { createApp } from '../../src/app';
import { prisma } from '../../src/config/prisma';

const app: Application = createApp();
let adminToken = '';

beforeAll(async () => {
  const res = await request(app).post('/api/admin/auth/login').send({ email: 'admin@petpremium.dev', password: 'admin123' });
  adminToken = res.body?.data?.token ?? '';
});

afterAll(async () => {
  await prisma.$disconnect();
});

const auth = () => ({ Authorization: `Bearer ${adminToken}` });

describe('admin auth', () => {
  it('logs in an admin', () => {
    expect(adminToken).toBeTruthy();
  });
  it('rejects wrong password', async () => {
    const res = await request(app).post('/api/admin/auth/login').send({ email: 'admin@petpremium.dev', password: 'nope' });
    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });
  it('forbids non-admin login', async () => {
    const res = await request(app).post('/api/admin/auth/login').send({ email: 'sarah@petpremium.dev', password: 'password123' });
    expect(res.status).toBe(403);
  });
  it('returns current admin via /me', async () => {
    const res = await request(app).get('/api/admin/auth/me').set(auth());
    expect(res.status).toBe(200);
    expect(res.body.data.role).toBe('ADMIN');
    expect(res.body.data.passwordHash).toBeUndefined();
  });
  it('blocks routes without token', async () => {
    expect((await request(app).get('/api/admin/users')).status).toBe(401);
  });
});

describe('admin dashboard & lists', () => {
  it('returns dashboard summary', async () => {
    const res = await request(app).get('/api/admin/dashboard').set(auth());
    expect(res.status).toBe(200);
    expect(res.body.data.counts.totalUsers).toBeGreaterThan(0);
    expect(Array.isArray(res.body.data.charts.petStatus)).toBe(true);
  });
  it.each(['users', 'pets', 'shops', 'reports', 'reviews', 'chats', 'notifications'])(
    'lists %s with pagination meta',
    async (resource) => {
      const res = await request(app).get(`/api/admin/${resource}?page=1&limit=5`).set(auth());
      expect(res.status).toBe(200);
      expect(res.body.meta).toHaveProperty('totalPages');
    },
  );
  it('rejects invalid pagination', async () => {
    const res = await request(app).get('/api/admin/users?limit=9999').set(auth());
    expect(res.status).toBe(400);
  });
  it('applies search and filters across resources', async () => {
    await Promise.all([
      request(app).get('/api/admin/users?search=alex&role=USER&verified=true&city=NY&state=NY').set(auth()),
      request(app).get('/api/admin/pets?search=dog&status=ACTIVE&gender=MALE&vaccinated=true&minPrice=1&maxPrice=9999').set(auth()),
      request(app).get('/api/admin/shops?search=pet&status=ACTIVE&verified=true').set(auth()),
      request(app).get('/api/admin/reports?status=OPEN&reason=spam&entity=pet').set(auth()),
      request(app).get('/api/admin/reviews?search=good&minRating=4').set(auth()),
      request(app).get('/api/admin/chats?search=alex').set(auth()),
    ]).then((rs) => rs.forEach((r) => expect(r.status).toBe(200)));
  });
});

describe('admin mutations', () => {
  it('updates a setting via upsert', async () => {
    const res = await request(app).patch('/api/admin/settings/supportEmail').set(auth()).send({ value: 'help@petpremium.dev', type: 'string' });
    expect(res.status).toBe(200);
    expect(res.body.data.value).toBe('help@petpremium.dev');
  });
  it('sends a broadcast notification', async () => {
    const res = await request(app).post('/api/admin/notifications').set(auth()).send({ title: 'Test', body: 'hi', targetType: 'ROLE', targetRole: 'USER' });
    expect(res.status).toBe(201);
    expect(res.body.data.sent).toBeGreaterThan(0);
  });
  it('lists settings', async () => {
    const res = await request(app).get('/api/admin/settings').set(auth());
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.data)).toBe(true);
  });
});

describe('admin user CRUD', () => {
  let userId = '';
  beforeAll(async () => {
    const u = await prisma.user.create({ data: { fullName: 'Temp User', email: `temp-${Date.now()}@test.dev`, phone: `+1${Date.now()}`, passwordHash: 'x' } });
    userId = u.id;
  });
  it('gets a user by id without passwordHash', async () => {
    const res = await request(app).get(`/api/admin/users/${userId}`).set(auth());
    expect(res.status).toBe(200);
    expect(res.body.data.passwordHash).toBeUndefined();
  });
  it('updates a user', async () => {
    const res = await request(app).patch(`/api/admin/users/${userId}`).set(auth()).send({ fullName: 'Renamed' });
    expect(res.body.data.fullName).toBe('Renamed');
  });
  it('sets role and status', async () => {
    expect((await request(app).patch(`/api/admin/users/${userId}/role`).set(auth()).send({ role: 'SHOP_OWNER' })).body.data.role).toBe('SHOP_OWNER');
    expect((await request(app).patch(`/api/admin/users/${userId}/status`).set(auth()).send({ isActive: false })).status).toBe(200);
  });
  it('404s for missing user', async () => {
    expect((await request(app).get('/api/admin/users/nope').set(auth())).status).toBe(404);
  });
  it('deletes the user', async () => {
    expect((await request(app).delete(`/api/admin/users/${userId}`).set(auth())).status).toBe(200);
  });
});

describe('admin pet CRUD', () => {
  let ownerId = '';
  let petId = '';
  beforeAll(async () => {
    const owner = await prisma.user.create({ data: { fullName: 'Pet Owner', email: `po-${Date.now()}@test.dev`, phone: `+1p${Date.now()}`, passwordHash: 'x' } });
    ownerId = owner.id;
    const pet = await prisma.pet.create({ data: { name: 'Temp Pet', type: 'Dog', price: 10, ownerId } });
    petId = pet.id;
  });
  afterAll(async () => { await prisma.user.delete({ where: { id: ownerId } }); });
  it('gets, updates and sets status', async () => {
    expect((await request(app).get(`/api/admin/pets/${petId}`).set(auth())).status).toBe(200);
    expect((await request(app).patch(`/api/admin/pets/${petId}/status`).set(auth()).send({ status: 'REJECTED' })).body.data.status).toBe('REJECTED');
    expect((await request(app).patch(`/api/admin/pets/${petId}`).set(auth()).send({ price: 99 })).body.data.price).toBe(99);
  });
  it('deletes the pet', async () => {
    expect((await request(app).delete(`/api/admin/pets/${petId}`).set(auth())).status).toBe(200);
  });
});

describe('admin shop CRUD', () => {
  let ownerId = '';
  let shopId = '';
  beforeAll(async () => {
    const owner = await prisma.user.create({ data: { fullName: 'Shop Owner', email: `so-${Date.now()}@test.dev`, phone: `+1s${Date.now()}`, passwordHash: 'x', role: 'SHOP_OWNER' } });
    ownerId = owner.id;
    const shop = await prisma.shop.create({ data: { shopName: 'Temp Shop', ownerId } });
    shopId = shop.id;
  });
  afterAll(async () => { await prisma.user.delete({ where: { id: ownerId } }); });
  it('gets, verifies, updates and sets status', async () => {
    expect((await request(app).get(`/api/admin/shops/${shopId}`).set(auth())).status).toBe(200);
    expect((await request(app).patch(`/api/admin/shops/${shopId}/verify`).set(auth()).send({ isVerified: true })).body.data.isVerified).toBe(true);
    expect((await request(app).patch(`/api/admin/shops/${shopId}/status`).set(auth()).send({ status: 'INACTIVE' })).body.data.status).toBe('INACTIVE');
    expect((await request(app).patch(`/api/admin/shops/${shopId}`).set(auth()).send({ city: 'Boston' })).body.data.city).toBe('Boston');
  });
  it('deletes the shop', async () => {
    expect((await request(app).delete(`/api/admin/shops/${shopId}`).set(auth())).status).toBe(200);
  });
});

describe('admin report & review', () => {
  let reporterId = '';
  let reportId = '';
  let reviewId = '';
  beforeAll(async () => {
    const u = await prisma.user.create({ data: { fullName: 'Reporter', email: `r-${Date.now()}@test.dev`, phone: `+1r${Date.now()}`, passwordHash: 'x' } });
    reporterId = u.id;
    reportId = (await prisma.report.create({ data: { reportedById: u.id, reason: 'Spam' } })).id;
    reviewId = (await prisma.review.create({ data: { userId: u.id, rating: 4, comment: 'ok' } })).id;
  });
  afterAll(async () => { await prisma.user.delete({ where: { id: reporterId } }); });
  it('gets and updates a report', async () => {
    expect((await request(app).get(`/api/admin/reports/${reportId}`).set(auth())).status).toBe(200);
    expect((await request(app).patch(`/api/admin/reports/${reportId}/status`).set(auth()).send({ status: 'RESOLVED' })).body.data.status).toBe('RESOLVED');
    expect((await request(app).patch(`/api/admin/reports/${reportId}/note`).set(auth()).send({ adminNote: 'closed' })).body.data.adminNote).toBe('closed');
  });
  it('gets and deletes a review', async () => {
    expect((await request(app).get(`/api/admin/reviews/${reviewId}`).set(auth())).status).toBe(200);
    expect((await request(app).delete(`/api/admin/reviews/${reviewId}`).set(auth())).status).toBe(200);
  });
});

describe('admin chat & self-delete guard', () => {
  let aId = '';
  let bId = '';
  let chatId = '';
  beforeAll(async () => {
    const a = await prisma.user.create({ data: { fullName: 'ChatA', email: `ca-${Date.now()}@test.dev`, phone: `+1ca${Date.now()}`, passwordHash: 'x' } });
    const b = await prisma.user.create({ data: { fullName: 'ChatB', email: `cb-${Date.now()}@test.dev`, phone: `+1cb${Date.now()}`, passwordHash: 'x' } });
    aId = a.id; bId = b.id;
    const chat = await prisma.chat.create({ data: { senderId: a.id, receiverId: b.id, lastMessage: 'hi' } });
    chatId = chat.id;
    await prisma.message.create({ data: { chatId, senderId: a.id, message: 'hello' } });
  });
  afterAll(async () => { await prisma.user.deleteMany({ where: { id: { in: [aId, bId] } } }); });
  it('reads chat messages', async () => {
    const res = await request(app).get(`/api/admin/chats/${chatId}/messages`).set(auth());
    expect(res.status).toBe(200);
    expect(res.body.data.length).toBeGreaterThan(0);
  });
  it('forbids admin self-delete', async () => {
    const me = await request(app).get('/api/admin/auth/me').set(auth());
    const res = await request(app).delete(`/api/admin/users/${me.body.data.id}`).set(auth());
    expect(res.status).toBe(400);
  });
});

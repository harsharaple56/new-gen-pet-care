/* eslint-disable no-console */
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

const PASSWORD = 'password123';

async function main() {
  console.log('🌱 Seeding database...');

  // Clean slate (order matters for FKs).
  await prisma.message.deleteMany();
  await prisma.chat.deleteMany();
  await prisma.favorite.deleteMany();
  await prisma.review.deleteMany();
  await prisma.report.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.petImage.deleteMany();
  await prisma.pet.deleteMany();
  await prisma.shopService.deleteMany();
  await prisma.shopImage.deleteMany();
  await prisma.shop.deleteMany();
  await prisma.sellerTrustProfile.deleteMany();
  await prisma.otpVerification.deleteMany();
  await prisma.user.deleteMany();
  await prisma.appSetting.deleteMany();

  const passwordHash = await bcrypt.hash(PASSWORD, 10);

  // ── Users ───────────────────────────────────────────────
  const alex = await prisma.user.create({
    data: {
      fullName: 'Alex Thompson',
      email: 'alex@petpremium.dev',
      phone: '+15550142',
      passwordHash,
      avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400',
      city: 'Brooklyn',
      state: 'NY',
      latitude: 40.6782,
      longitude: -73.9442,
      bio: 'Pet lover, hiker, and proud owner of three rescue dogs from Brooklyn.',
      isEmailVerified: true,
      isPhoneVerified: true,
      trustProfile: {
        create: {
          verificationStatus: 'VERIFIED',
          identityVerified: true,
          phoneVerified: true,
          emailVerified: true,
          totalListings: 4,
          successfulDeals: 12,
          trustScore: 92,
        },
      },
    },
  });

  const sarah = await prisma.user.create({
    data: {
      fullName: 'Sarah Jenkins',
      email: 'sarah@petpremium.dev',
      phone: '+15550188',
      passwordHash,
      avatarUrl: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=400',
      city: 'Manhattan',
      state: 'NY',
      latitude: 40.7549,
      longitude: -73.984,
      bio: 'Trusted breeder. Member since 2021.',
      isEmailVerified: true,
      isPhoneVerified: true,
      trustProfile: {
        create: {
          verificationStatus: 'VERIFIED',
          identityVerified: true,
          phoneVerified: true,
          emailVerified: true,
          totalListings: 3,
          successfulDeals: 9,
          trustScore: 95,
        },
      },
    },
  });

  const petzone = await prisma.user.create({
    data: {
      fullName: 'PetZone Owner',
      email: 'owner@petzone.dev',
      phone: '+15550190',
      passwordHash,
      role: 'SHOP_OWNER',
      city: 'New York',
      state: 'NY',
      latitude: 40.7233,
      longitude: -74.0029,
      isEmailVerified: true,
      trustProfile: { create: { verificationStatus: 'VERIFIED', emailVerified: true } },
    },
  });

  // ── Admin ───────────────────────────────────────────────
  await prisma.user.create({
    data: {
      fullName: 'Platform Admin',
      email: 'admin@petpremium.dev',
      phone: '+15550100',
      passwordHash: await bcrypt.hash('admin123', 10),
      role: 'ADMIN',
      city: 'New York',
      state: 'NY',
      isEmailVerified: true,
      isPhoneVerified: true,
    },
  });

  // ── App settings ────────────────────────────────────────
  await prisma.appSetting.createMany({
    data: [
      { key: 'maintenanceMode', value: 'false', type: 'boolean' },
      { key: 'allowNewListings', value: 'true', type: 'boolean' },
      { key: 'supportEmail', value: 'support@petpremium.dev', type: 'string' },
      { key: 'maxImagesPerPet', value: '8', type: 'number' },
    ],
    skipDuplicates: true,
  });

  // ── Pets ────────────────────────────────────────────────
  const petsData = [
    {
      owner: sarah,
      name: 'Cooper the Corgi',
      type: 'Dog',
      breed: 'Welsh Corgi',
      age: '2 Months',
      gender: 'MALE' as const,
      price: 1200,
      vaccinated: true,
      healthStatus: 'Vaccinated, Dewormed, Health checked',
      description:
        'Cooper is a playful and affectionate Welsh Corgi puppy. He is very social, great with kids and other pets, and already responds to basic commands.',
      image: 'https://images.unsplash.com/photo-1612536057832-2ff7ead58194?w=800',
    },
    {
      owner: sarah,
      name: 'Luna',
      type: 'Cat',
      breed: 'Tabby',
      age: '3 Months',
      gender: 'FEMALE' as const,
      price: 850,
      vaccinated: true,
      healthStatus: 'Vaccinated, Litter trained',
      description: 'A curious and gentle tabby kitten looking for a loving home.',
      image: 'https://images.unsplash.com/photo-1574158622682-e40e69881006?w=800',
    },
    {
      owner: alex,
      name: 'Max',
      type: 'Dog',
      breed: 'Golden Retriever',
      age: '1 Year',
      gender: 'MALE' as const,
      price: 1500,
      vaccinated: true,
      healthStatus: 'Fully vaccinated, Neutered',
      description: 'Friendly and energetic Golden Retriever, perfect family companion.',
      image: 'https://images.unsplash.com/photo-1552053831-71594a27632d?w=800',
    },
    {
      owner: alex,
      name: 'Bella',
      type: 'Dog',
      breed: 'French Bulldog',
      age: '4 Months',
      gender: 'FEMALE' as const,
      price: 1100,
      vaccinated: true,
      healthStatus: 'Vaccinated, Dewormed',
      description: 'Adorable French Bulldog puppy with a calm temperament.',
      image: 'https://images.unsplash.com/photo-1583512603805-3cc6b41f3edb?w=800',
    },
    {
      owner: alex,
      name: 'Rio',
      type: 'Bird',
      breed: 'Macaw',
      age: '6 Months',
      gender: 'UNKNOWN' as const,
      price: 2000,
      vaccinated: false,
      status: 'SOLD' as const,
      description: 'Vibrant and intelligent macaw.',
      image: 'https://images.unsplash.com/photo-1552728089-57bdde30beb3?w=800',
    },
  ];

  const createdPets = [];
  for (const p of petsData) {
    const pet = await prisma.pet.create({
      data: {
        ownerId: p.owner.id,
        name: p.name,
        type: p.type,
        breed: p.breed,
        age: p.age,
        gender: p.gender,
        price: p.price,
        vaccinated: p.vaccinated,
        healthStatus: p.healthStatus ?? null,
        description: p.description,
        status: p.status ?? 'ACTIVE',
        city: 'Brooklyn',
        state: 'NY',
        latitude: 40.6782 + Math.random() * 0.05,
        longitude: -73.9442 + Math.random() * 0.05,
        views: Math.floor(Math.random() * 500),
        images: { create: [{ imageUrl: p.image, sortOrder: 0 }] },
      },
    });
    createdPets.push(pet);
  }

  // ── Shops ───────────────────────────────────────────────
  const pawsShop = await prisma.shop.create({
    data: {
      ownerId: sarah.id,
      shopName: 'Paws & Whiskers Boutique',
      description: 'Premium grooming, spa and pet supplies in the heart of Brooklyn.',
      phone: '+15550111',
      email: 'hello@pawswhiskers.dev',
      address: '120 Bedford Ave',
      city: 'Brooklyn',
      state: 'NY',
      latitude: 40.7178,
      longitude: -73.9577,
      openingTime: '09:00',
      closingTime: '19:00',
      rating: 4.9,
      totalReviews: 128,
      isVerified: true,
      status: 'ACTIVE',
      images: {
        create: [
          { imageUrl: 'https://images.unsplash.com/photo-1607923432780-7a9c30adcb72?w=800', sortOrder: 0 },
        ],
      },
      services: {
        create: [
          { serviceName: 'Full Grooming', price: 65, description: '90 min' },
          { serviceName: 'Bath & Brush', price: 35, description: '45 min' },
          { serviceName: 'Nail Trim', price: 18, description: '20 min' },
        ],
      },
    },
  });

  await prisma.shop.create({
    data: {
      ownerId: petzone.id,
      shopName: 'PetZone Soho',
      description: 'Your neighbourhood pet care, training and boarding center.',
      phone: '+15550133',
      email: 'hello@petzone.dev',
      address: '88 Spring St',
      city: 'New York',
      state: 'NY',
      latitude: 40.7233,
      longitude: -74.0029,
      openingTime: '08:00',
      closingTime: '20:00',
      rating: 4.7,
      totalReviews: 86,
      isVerified: true,
      status: 'ACTIVE',
      images: {
        create: [
          { imageUrl: 'https://images.unsplash.com/photo-1601758228041-f3b2795255f1?w=800', sortOrder: 0 },
        ],
      },
      services: {
        create: [
          { serviceName: 'Day Boarding', price: 40, description: 'Per day' },
          { serviceName: 'Obedience Training', price: 90, description: 'Per session' },
        ],
      },
    },
  });

  // ── Favorites ───────────────────────────────────────────
  await prisma.favorite.create({
    data: { userId: alex.id, type: 'PET', petId: createdPets[0].id },
  });
  await prisma.favorite.create({
    data: { userId: alex.id, type: 'SHOP', shopId: pawsShop.id },
  });

  // ── Reviews ─────────────────────────────────────────────
  await prisma.review.createMany({
    data: [
      { userId: alex.id, shopId: pawsShop.id, rating: 5, comment: 'Sarah was incredible! Cooper is healthy and well-adjusted.' },
      { userId: petzone.id, shopId: pawsShop.id, rating: 4, comment: 'Great experience. Very professional breeder.' },
    ],
  });

  // ── Chat + Messages ─────────────────────────────────────
  const chat = await prisma.chat.create({
    data: {
      senderId: alex.id,
      receiverId: sarah.id,
      petId: createdPets[0].id,
      lastMessage: 'Yes, he is! Cooper is very social.',
    },
  });
  await prisma.message.createMany({
    data: [
      { chatId: chat.id, senderId: alex.id, message: 'Hi! I’m interested in the Corgi pup. Is he still available for viewing?', messageType: 'TEXT' },
      { chatId: chat.id, senderId: sarah.id, message: 'Yes, he is! Cooper is very social. Would you like to schedule a call or visit?', messageType: 'TEXT' },
    ],
  });

  // ── Notifications ───────────────────────────────────────
  await prisma.notification.createMany({
    data: [
      { userId: alex.id, title: 'Welcome to Pet Premium Care', body: 'Start exploring pets near you.', type: 'GENERAL' },
      { userId: alex.id, title: 'New message from Sarah', body: 'Cooper is very social...', type: 'CHAT' },
    ],
  });

  console.log('✅ Seed complete.');
  console.log(`   Login with: alex@petpremium.dev / ${PASSWORD}`);
  console.log(`   Or:         sarah@petpremium.dev / ${PASSWORD}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

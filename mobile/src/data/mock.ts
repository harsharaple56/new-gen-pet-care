/**
 * Mock data — lets the UI run immediately without a backend.
 * Swap these for real API responses later; the shapes match src/types.
 */
import type {
  Category,
  Chat,
  Pet,
  SellerTrustProfile,
  Shop,
  User,
} from '@/types';

export const currentUser: User = {
  id: 'u1',
  fullName: 'Alex Thompson',
  email: 'alex@petpremium.com',
  phone: '+1 555 0142',
  avatarUrl:
    'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&q=80',
  role: 'USER',
  bio: 'Pet lover, hiker, and proud owner of three rescue dogs from Brooklyn.',
  isPhoneVerified: true,
  isEmailVerified: true,
  city: 'Brooklyn',
  state: 'NY',
  locationLat: 40.6782,
  locationLng: -73.9442,
};

export const categories: Category[] = [
  { id: 'c1', label: 'Grooming', icon: 'cut-outline', iconSet: 'ion', color: '#8B5CF6' },
  { id: 'c2', label: 'Vet', icon: 'medkit-outline', iconSet: 'ion', color: '#FF6B6B' },
  { id: 'c3', label: 'Boarding', icon: 'home-outline', iconSet: 'ion', color: '#34C77B' },
  { id: 'c4', label: 'Training', icon: 'bone', iconSet: 'mci', color: '#FBB034' },
  { id: 'c5', label: 'Spa', icon: 'paw-outline', iconSet: 'ion', color: '#22BDB8' },
];

export const petFilters = ['All', 'Dogs', 'Cats', 'Birds', 'Reptiles'];

export const pets: Pet[] = [
  {
    id: 'p1',
    ownerId: 's1',
    name: 'Cooper',
    type: 'Dog',
    breed: 'Welsh Corgi',
    ageLabel: '2 Months',
    gender: 'Male',
    price: 1200,
    description:
      'Cooper is a playful and affectionate Welsh Corgi puppy. He is very social, great with kids and other pets, and already responds to basic commands.',
    healthStatus: ['Vaccinated', 'Dewormed', 'Vet Checked'],
    vaccinated: true,
    verified: true,
    rating: 4.9,
    city: 'Brooklyn',
    state: 'NY',
    locationLat: 40.6782,
    locationLng: -73.9442,
    status: 'ACTIVE',
    views: 342,
    likes: 45,
    images: [
      'https://images.unsplash.com/photo-1612536057832-2ff7ead58194?w=800&q=80',
      'https://images.unsplash.com/photo-1546527868-ccb7ee7dfa6a?w=800&q=80',
    ],
  },
  {
    id: 'p2',
    ownerId: 's2',
    name: 'Luna',
    type: 'Cat',
    breed: 'Siberian',
    ageLabel: '3 Months',
    gender: 'Female',
    price: 850,
    description:
      'Luna is a gentle Siberian kitten with a soft, fluffy coat. She loves cuddles and is fully litter trained.',
    healthStatus: ['Vaccinated', 'Vet Checked'],
    vaccinated: true,
    verified: true,
    rating: 4.8,
    city: 'Manhattan',
    state: 'NY',
    locationLat: 40.7831,
    locationLng: -73.9712,
    status: 'ACTIVE',
    views: 210,
    likes: 38,
    images: [
      'https://images.unsplash.com/photo-1574158622682-e40e69881006?w=800&q=80',
    ],
  },
  {
    id: 'p3',
    ownerId: 's1',
    name: 'Max',
    type: 'Dog',
    breed: 'Golden Retriever',
    ageLabel: '1 year',
    gender: 'Male',
    price: 1500,
    description:
      'Max is a loyal Golden Retriever, fully trained and wonderful with families. Healthy and energetic.',
    healthStatus: ['Vaccinated', 'Dewormed', 'Neutered'],
    vaccinated: true,
    verified: true,
    rating: 4.9,
    city: 'Queens',
    state: 'NY',
    locationLat: 40.7282,
    locationLng: -73.7949,
    status: 'ACTIVE',
    views: 512,
    likes: 89,
    images: [
      'https://images.unsplash.com/photo-1633722715463-d30f4f325e24?w=800&q=80',
    ],
  },
  {
    id: 'p4',
    ownerId: 's3',
    name: 'Bella',
    type: 'Dog',
    breed: 'Pomeranian',
    ageLabel: '4 Months',
    gender: 'Female',
    price: 1100,
    description:
      'Bella is an adorable, fluffy Pomeranian. Playful, affectionate and great for apartment living.',
    healthStatus: ['Vaccinated', 'Vet Checked'],
    vaccinated: true,
    verified: false,
    rating: 4.7,
    city: 'Brooklyn',
    state: 'NY',
    locationLat: 40.6892,
    locationLng: -73.9892,
    status: 'ACTIVE',
    views: 187,
    likes: 31,
    images: [
      'https://images.unsplash.com/photo-1583337130417-3346a1be7dee?w=800&q=80',
    ],
  },
  {
    id: 'p5',
    ownerId: 's1',
    name: 'Rio',
    type: 'Bird',
    breed: 'Macaw',
    ageLabel: '6 Months',
    gender: 'Male',
    price: 950,
    description: 'Rio is a vibrant, friendly Macaw who loves to mimic sounds.',
    healthStatus: ['Vet Checked'],
    vaccinated: false,
    verified: true,
    rating: 4.6,
    city: 'Bronx',
    state: 'NY',
    locationLat: 40.8448,
    locationLng: -73.8648,
    status: 'SOLD',
    views: 96,
    likes: 12,
    images: [
      'https://images.unsplash.com/photo-1552728089-57bdde30beb3?w=800&q=80',
    ],
  },
  {
    id: 'p6',
    ownerId: 's1',
    name: 'Coco',
    type: 'Cat',
    breed: 'British Shorthair',
    ageLabel: '5 Months',
    gender: 'Female',
    price: 990,
    description: 'Coco is a calm British Shorthair with plush grey fur.',
    healthStatus: ['Vaccinated'],
    vaccinated: true,
    verified: false,
    rating: 4.5,
    city: 'Brooklyn',
    state: 'NY',
    locationLat: 40.6712,
    locationLng: -73.9442,
    status: 'DRAFT',
    views: 0,
    likes: 0,
    images: [
      'https://images.unsplash.com/photo-1574144611937-0df059b5ef3e?w=800&q=80',
    ],
  },
];

export const shops: Shop[] = [
  {
    id: 'sh1',
    ownerId: 's1',
    shopName: 'Paws & Whiskers Boutique',
    description:
      'A premium pet care boutique offering grooming, spa and supplies. Our certified groomers treat every pet like royalty.',
    phone: '+1 (555) 010-2030',
    email: 'hello@pawswhiskers.com',
    address: '210 Soho Street',
    city: 'Manhattan',
    state: 'NY',
    locationLat: 40.7233,
    locationLng: -74.0,
    openingTime: '09:00',
    closingTime: '20:00',
    isOpenNow: true,
    rating: 4.9,
    totalReviews: 128,
    distanceKm: 1.2,
    isVerified: true,
    status: 'ACTIVE',
    categories: ['Grooming', 'Spa', 'Supplies'],
    logoUrl:
      'https://images.unsplash.com/photo-1601758228041-f3b2795255f1?w=400&q=80',
    images: [
      'https://images.unsplash.com/photo-1601758003122-53c40e686a19?w=800&q=80',
      'https://images.unsplash.com/photo-1583337130417-3346a1be7dee?w=800&q=80',
    ],
    services: [
      { id: 'sv1', serviceName: 'Full Grooming', durationLabel: '90 min', price: 65 },
      { id: 'sv2', serviceName: 'Bath & Brush', durationLabel: '45 min', price: 35 },
      { id: 'sv3', serviceName: 'Nail Trim', durationLabel: '20 min', price: 18 },
      { id: 'sv4', serviceName: 'Spa Package', durationLabel: '120 min', price: 95 },
    ],
  },
  {
    id: 'sh2',
    ownerId: 's2',
    shopName: 'PetZone Soho',
    description:
      'Your friendly neighbourhood pet store with grooming, training and premium supplies.',
    phone: '+1 (555) 220-7788',
    email: 'care@petzonesoho.com',
    address: '88 Grand Ave',
    city: 'New York',
    state: 'NY',
    locationLat: 40.7223,
    locationLng: -73.9981,
    openingTime: '08:00',
    closingTime: '21:00',
    isOpenNow: true,
    rating: 4.8,
    totalReviews: 96,
    distanceKm: 0.8,
    isVerified: true,
    status: 'ACTIVE',
    categories: ['Grooming', 'Training', 'Supplies'],
    logoUrl:
      'https://images.unsplash.com/photo-1518717758536-85ae29035b6d?w=400&q=80',
    images: [
      'https://images.unsplash.com/photo-1567306226416-28f0efdc88ce?w=800&q=80',
    ],
    services: [
      { id: 'sv5', serviceName: 'Puppy Training', durationLabel: '60 min', price: 50 },
      { id: 'sv6', serviceName: 'Deluxe Grooming', durationLabel: '90 min', price: 70 },
    ],
  },
];

export const sellerProfiles: Record<string, SellerTrustProfile> = {
  s1: {
    userId: 's1',
    name: 'Sarah Jenkins',
    avatarUrl:
      'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=400&q=80',
    verified: true,
    responseRate: 95,
    memberSince: 2021,
    totalListings: 3,
    reviewCount: 120,
    reviews: [
      {
        id: 'r1',
        userName: 'Michael T.',
        userAvatar:
          'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&q=80',
        rating: 5,
        comment: 'Sarah was incredible! Cooper is healthy and well-adjusted.',
        createdAt: '2026-05-12',
      },
      {
        id: 'r2',
        userName: 'Linda G.',
        userAvatar:
          'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=200&q=80',
        rating: 4,
        comment: 'Great experience. Very professional breeder.',
        createdAt: '2026-04-28',
      },
    ],
  },
};

export const chats: Chat[] = [
  {
    id: 'ch1',
    participant: {
      id: 's1',
      name: 'Sarah Jenkins',
      avatar:
        'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=200&q=80',
      online: true,
    },
    messages: [
      {
        id: 'm1',
        senderId: 's1',
        type: 'TEXT',
        message: "Hi! I'm interested in the Corgi pup. Is he still available for viewing?",
        createdAt: '2026-06-28T10:00:00Z',
      },
      {
        id: 'm2',
        senderId: 's1',
        type: 'LISTING',
        listing: {
          petId: 'p1',
          name: 'Corgi Pup',
          price: 1200,
          image:
            'https://images.unsplash.com/photo-1612536057832-2ff7ead58194?w=400&q=80',
        },
        createdAt: '2026-06-28T10:01:00Z',
      },
      {
        id: 'm3',
        senderId: 'u1',
        type: 'TEXT',
        message: 'Yes, he is! Cooper is very social. Would you like to schedule a call or visit?',
        createdAt: '2026-06-28T10:02:00Z',
      },
    ],
  },
];

export const dashboardStats = {
  bookingsToday: 12,
  totalReviews: 4.8,
  profileViews: '1.2k',
  earnings: 1240.5,
};

export const profileStats = { listings: 4, chats: 12, reviews: 48 };

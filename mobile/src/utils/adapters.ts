/**
 * Adapters that map backend API entities (Api*) onto the existing UI domain
 * types used by the screens and presentational components. This lets us wire
 * real data without touching any component's props or visual design.
 */
import type { ApiPet } from '../types/pet';
import type { ApiShop } from '../types/shop';
import type { Pet, PetStatus, Shop, ShopService } from '../types';

const PET_IMAGE_FALLBACK =
  'https://images.unsplash.com/photo-1543466835-00a7907e9de1?w=600&q=80';
const SHOP_IMAGE_FALLBACK =
  'https://images.unsplash.com/photo-1601758228041-f3b2795255f1?w=600&q=80';

function splitHealth(value: string | null): string[] {
  if (!value) return [];
  return value
    .split(',')
    .map((part) => part.trim())
    .filter(Boolean);
}

function isOpenNow(opening: string | null, closing: string | null): boolean {
  if (!opening || !closing) return true;
  const now = new Date();
  const minutes = now.getHours() * 60 + now.getMinutes();
  const toMinutes = (t: string) => {
    const [h, m] = t.split(':').map((n) => parseInt(n, 10));
    return (h || 0) * 60 + (m || 0);
  };
  return minutes >= toMinutes(opening) && minutes <= toMinutes(closing);
}

export function mapApiPetToPet(p: ApiPet): Pet {
  const images = p.images
    .slice()
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map((img) => img.imageUrl);

  return {
    id: p.id,
    ownerId: p.ownerId,
    name: p.name,
    type: p.type,
    breed: p.breed ?? '',
    ageLabel: p.age ?? '',
    gender: p.gender === 'FEMALE' ? 'Female' : 'Male',
    price: p.price,
    description: p.description ?? '',
    healthStatus: splitHealth(p.healthStatus),
    vaccinated: p.vaccinated,
    verified: Boolean(p.owner?.isPhoneVerified),
    rating: 5,
    city: p.city ?? '',
    state: p.state ?? '',
    locationLat: p.latitude ?? 0,
    locationLng: p.longitude ?? 0,
    status: p.status as PetStatus,
    images: images.length ? images : [PET_IMAGE_FALLBACK],
    views: p.views,
    likes: 0,
  };
}

export function mapApiShopToShop(s: ApiShop): Shop {
  const images = s.images
    .slice()
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map((img) => img.imageUrl);

  const services: ShopService[] = s.services.map((svc) => ({
    id: svc.id,
    serviceName: svc.serviceName,
    durationLabel: '',
    price: svc.price,
    description: svc.description ?? undefined,
  }));

  return {
    id: s.id,
    ownerId: s.ownerId,
    shopName: s.shopName,
    description: s.description ?? '',
    phone: s.phone ?? '',
    email: s.email ?? '',
    address: s.address ?? '',
    city: s.city ?? '',
    state: s.state ?? '',
    locationLat: s.latitude ?? 0,
    locationLng: s.longitude ?? 0,
    openingTime: s.openingTime ?? '',
    closingTime: s.closingTime ?? '',
    isOpenNow: isOpenNow(s.openingTime, s.closingTime),
    rating: s.rating,
    totalReviews: s.totalReviews,
    distanceKm: s.distanceKm ?? 0,
    isVerified: s.isVerified,
    status: s.status,
    categories: services.map((svc) => svc.serviceName),
    images: images.length ? images : [SHOP_IMAGE_FALLBACK],
    logoUrl: images[0] ?? SHOP_IMAGE_FALLBACK,
    services,
  };
}

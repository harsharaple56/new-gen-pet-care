import { api, unwrap, unwrapWithMeta } from './api';
import type { PaginationMeta } from '../types/api';
import type {
  ApiShop,
  ApiShopService,
  CreateShopPayload,
  ShopQuery,
} from '../types/shop';

export interface CreateServicePayload {
  serviceName: string;
  price?: number;
  description?: string;
}

export const shopService = {
  async list(query: ShopQuery = {}): Promise<{ shops: ApiShop[]; meta?: PaginationMeta }> {
    const { data, meta } = await unwrapWithMeta<ApiShop[]>(api.get('/shops', { params: query }));
    return { shops: data, meta: meta as PaginationMeta | undefined };
  },

  getById(id: string): Promise<ApiShop> {
    return unwrap<ApiShop>(api.get(`/shops/${id}`));
  },

  myShop(): Promise<ApiShop> {
    return unwrap<ApiShop>(api.get('/shops/my-shop'));
  },

  create(payload: CreateShopPayload): Promise<ApiShop> {
    return unwrap<ApiShop>(api.post('/shops', payload));
  },

  update(id: string, payload: Partial<CreateShopPayload>): Promise<ApiShop> {
    return unwrap<ApiShop>(api.patch(`/shops/${id}`, payload));
  },

  remove(id: string): Promise<{ id: string }> {
    return unwrap<{ id: string }>(api.delete(`/shops/${id}`));
  },

  uploadImages(id: string, formData: FormData): Promise<ApiShop> {
    return unwrap<ApiShop>(
      api.post(`/shops/${id}/images`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      }),
    );
  },

  addService(id: string, payload: CreateServicePayload): Promise<ApiShopService> {
    return unwrap<ApiShopService>(api.post(`/shops/${id}/services`, payload));
  },

  updateService(id: string, serviceId: string, payload: Partial<CreateServicePayload>): Promise<ApiShopService> {
    return unwrap<ApiShopService>(api.patch(`/shops/${id}/services/${serviceId}`, payload));
  },

  removeService(id: string, serviceId: string): Promise<{ id: string }> {
    return unwrap<{ id: string }>(api.delete(`/shops/${id}/services/${serviceId}`));
  },
};

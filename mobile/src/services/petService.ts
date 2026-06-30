import { api, unwrap, unwrapWithMeta } from './api';
import type { PaginationMeta } from '../types/api';
import type { ApiPet, CreatePetPayload, PetQuery } from '../types/pet';

export const petService = {
  async list(query: PetQuery = {}): Promise<{ pets: ApiPet[]; meta?: PaginationMeta }> {
    const { data, meta } = await unwrapWithMeta<ApiPet[]>(api.get('/pets', { params: query }));
    return { pets: data, meta: meta as PaginationMeta | undefined };
  },

  getById(id: string): Promise<ApiPet> {
    return unwrap<ApiPet>(api.get(`/pets/${id}`));
  },

  myListings(): Promise<ApiPet[]> {
    return unwrap<ApiPet[]>(api.get('/pets/my-listings'));
  },

  create(payload: CreatePetPayload): Promise<ApiPet> {
    return unwrap<ApiPet>(api.post('/pets', payload));
  },

  update(id: string, payload: Partial<CreatePetPayload>): Promise<ApiPet> {
    return unwrap<ApiPet>(api.patch(`/pets/${id}`, payload));
  },

  remove(id: string): Promise<{ id: string }> {
    return unwrap<{ id: string }>(api.delete(`/pets/${id}`));
  },

  updateStatus(id: string, status: ApiPet['status']): Promise<ApiPet> {
    return unwrap<ApiPet>(api.patch(`/pets/${id}/status`, { status }));
  },

  uploadImages(id: string, formData: FormData): Promise<ApiPet> {
    return unwrap<ApiPet>(
      api.post(`/pets/${id}/images`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      }),
    );
  },
};

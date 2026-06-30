import { api, unwrap } from './api';
import type {
  ApiFavorite,
  ToggleFavoritePayload,
  ToggleFavoriteResult,
} from '../types/favorite';

export const favoriteService = {
  list(): Promise<ApiFavorite[]> {
    return unwrap<ApiFavorite[]>(api.get('/favorites'));
  },

  toggle(payload: ToggleFavoritePayload): Promise<ToggleFavoriteResult> {
    return unwrap<ToggleFavoriteResult>(api.post('/favorites/toggle', payload));
  },

  add(payload: ToggleFavoritePayload): Promise<ApiFavorite> {
    return unwrap<ApiFavorite>(api.post('/favorites', payload));
  },

  remove(id: string): Promise<{ id: string }> {
    return unwrap<{ id: string }>(api.delete(`/favorites/${id}`));
  },
};

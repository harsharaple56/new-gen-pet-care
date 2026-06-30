import { api, unwrap } from './api';
import type { ApiReview, CreateReviewPayload, ReviewQuery } from '../types/review';

export const reviewService = {
  list(query: ReviewQuery = {}): Promise<ApiReview[]> {
    return unwrap<ApiReview[]>(api.get('/reviews', { params: query }));
  },

  create(payload: CreateReviewPayload): Promise<ApiReview> {
    return unwrap<ApiReview>(api.post('/reviews', payload));
  },
};

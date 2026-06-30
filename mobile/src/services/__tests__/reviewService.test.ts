import { reviewService } from '../reviewService';
import { api } from '../api';
import type { ApiReview } from '../../types/review';

// Replace the real axios-backed api module with mocks, keeping a faithful
// implementation of the unwrap helpers so we still exercise envelope handling.
jest.mock('../api', () => {
  const get = jest.fn();
  const post = jest.fn();
  return {
    api: { get, post },
    unwrap: async (p: Promise<{ data: { data: unknown } }>) => (await p).data.data,
    unwrapWithMeta: async (p: Promise<{ data: { data: unknown; meta: unknown } }>) => {
      const res = await p;
      return { data: res.data.data, meta: res.data.meta };
    },
  };
});

const mockedApi = api as unknown as { get: jest.Mock; post: jest.Mock };

const sampleReview: ApiReview = {
  id: 'rev1',
  userId: 'u1',
  shopId: 'shop1',
  petId: null,
  rating: 5,
  comment: 'Great service',
  createdAt: '2026-06-30T00:00:00.000Z',
  user: { id: 'u1', fullName: 'Alex Thompson', avatarUrl: null },
};

describe('reviewService.list', () => {
  it('requests /reviews with the query params and unwraps the data', async () => {
    mockedApi.get.mockResolvedValue({ data: { data: [sampleReview] } });

    const result = await reviewService.list({ shopId: 'shop1' });

    expect(mockedApi.get).toHaveBeenCalledWith('/reviews', { params: { shopId: 'shop1' } });
    expect(result).toEqual([sampleReview]);
  });

  it('defaults to an empty query object when none is provided', async () => {
    mockedApi.get.mockResolvedValue({ data: { data: [] } });

    const result = await reviewService.list();

    expect(mockedApi.get).toHaveBeenCalledWith('/reviews', { params: {} });
    expect(result).toEqual([]);
  });
});

describe('reviewService.create', () => {
  it('posts the payload to /reviews and returns the created review', async () => {
    mockedApi.post.mockResolvedValue({ data: { data: sampleReview } });

    const payload = { shopId: 'shop1', rating: 5, comment: 'Great service' };
    const result = await reviewService.create(payload);

    expect(mockedApi.post).toHaveBeenCalledWith('/reviews', payload);
    expect(result).toEqual(sampleReview);
  });

  it('propagates errors from the api', async () => {
    mockedApi.post.mockRejectedValue({ message: 'rating or comment is required' });

    await expect(reviewService.create({ petId: 'p1', rating: 4 })).rejects.toEqual({
      message: 'rating or comment is required',
    });
  });
});

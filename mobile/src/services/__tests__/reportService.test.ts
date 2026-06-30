import { reportService } from '../reportService';
import { api } from '../api';
import type { ApiReport } from '../../types/report';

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

const sampleReport: ApiReport = {
  id: 'rep1',
  reportedById: 'u1',
  targetUserId: null,
  petId: null,
  shopId: 'shop1',
  reason: 'Spam or misleading',
  description: 'Looks like a duplicate',
  status: 'OPEN',
  adminNote: null,
  createdAt: '2026-06-30T00:00:00.000Z',
};

describe('reportService.create', () => {
  it('posts the payload to /reports and returns the created report', async () => {
    mockedApi.post.mockResolvedValue({ data: { data: sampleReport } });

    const payload = { shopId: 'shop1', reason: 'Spam or misleading', description: 'Looks like a duplicate' };
    const result = await reportService.create(payload);

    expect(mockedApi.post).toHaveBeenCalledWith('/reports', payload);
    expect(result).toEqual(sampleReport);
  });

  it('supports reporting a user via targetUserId', async () => {
    mockedApi.post.mockResolvedValue({ data: { data: { ...sampleReport, shopId: null, targetUserId: 'u2' } } });

    const result = await reportService.create({ targetUserId: 'u2', reason: 'Scam or fraud' });

    expect(mockedApi.post).toHaveBeenCalledWith('/reports', { targetUserId: 'u2', reason: 'Scam or fraud' });
    expect(result.targetUserId).toBe('u2');
  });

  it('propagates errors from the api', async () => {
    mockedApi.post.mockRejectedValue({ message: 'A target (user, pet or shop) is required' });

    await expect(reportService.create({ reason: 'Other' })).rejects.toEqual({
      message: 'A target (user, pet or shop) is required',
    });
  });
});

describe('reportService.myReports', () => {
  it('requests /reports/my-reports and unwraps the list', async () => {
    mockedApi.get.mockResolvedValue({ data: { data: [sampleReport] } });

    const result = await reportService.myReports();

    expect(mockedApi.get).toHaveBeenCalledWith('/reports/my-reports');
    expect(result).toEqual([sampleReport]);
  });
});

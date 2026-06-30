import { requireAdmin } from '../../src/middlewares/requireAdmin';
import { AppError } from '../../src/utils/AppError';
import type { Request, Response, NextFunction } from 'express';

function mockReq(user?: { role: string }): Request {
  return { user } as unknown as Request;
}

describe('requireAdmin', () => {
  const res = {} as Response;
  it('throws unauthorized without a user', () => {
    const next = jest.fn() as unknown as NextFunction;
    expect(() => requireAdmin(mockReq(), res, next)).toThrow(AppError);
    expect(next).not.toHaveBeenCalled();
  });
  it('throws forbidden for non-admin', () => {
    const next = jest.fn() as unknown as NextFunction;
    expect(() => requireAdmin(mockReq({ role: 'USER' }), res, next)).toThrow('Admin access required');
  });
  it('passes for admin', () => {
    const next = jest.fn() as unknown as NextFunction;
    requireAdmin(mockReq({ role: 'ADMIN' }), res, next);
    expect(next).toHaveBeenCalled();
  });
});

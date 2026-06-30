import { AppError } from '../../src/utils/AppError';

describe('AppError', () => {
  it('builds a 400 badRequest with details', () => {
    const err = AppError.badRequest('Invalid', { field: 'email' });
    expect(err).toBeInstanceOf(AppError);
    expect(err).toBeInstanceOf(Error);
    expect(err.statusCode).toBe(400);
    expect(err.message).toBe('Invalid');
    expect(err.isOperational).toBe(true);
    expect(err.details).toEqual({ field: 'email' });
  });

  it('exposes the expected status codes for each factory', () => {
    expect(AppError.unauthorized().statusCode).toBe(401);
    expect(AppError.forbidden().statusCode).toBe(403);
    expect(AppError.notFound().statusCode).toBe(404);
    expect(AppError.conflict().statusCode).toBe(409);
  });

  it('uses sensible default messages', () => {
    expect(AppError.notFound().message).toBe('Resource not found');
    expect(AppError.unauthorized().message).toBe('Unauthorized');
  });
});

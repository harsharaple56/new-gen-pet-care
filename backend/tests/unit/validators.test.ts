import { loginSchema, registerSchema } from '../../src/validators/auth.validator';
import { toggleFavoriteSchema } from '../../src/validators/favorite.validator';

describe('auth validators', () => {
  it('accepts a valid registration', () => {
    const result = registerSchema.safeParse({
      fullName: 'Alex Thompson',
      email: 'alex@petpremium.dev',
      password: 'password123',
    });
    expect(result.success).toBe(true);
  });

  it('rejects an invalid email', () => {
    const result = registerSchema.safeParse({
      fullName: 'Alex',
      email: 'not-an-email',
      password: 'password123',
    });
    expect(result.success).toBe(false);
  });

  it('rejects a short password on login schema', () => {
    expect(loginSchema.safeParse({ email: 'a@b.com', password: '' }).success).toBe(false);
    expect(loginSchema.safeParse({ email: 'a@b.com', password: 'x' }).success).toBe(true);
  });
});

describe('toggleFavorite validator', () => {
  it('requires petId when type is PET', () => {
    expect(toggleFavoriteSchema.safeParse({ type: 'PET', petId: 'p1' }).success).toBe(true);
    expect(toggleFavoriteSchema.safeParse({ type: 'PET' }).success).toBe(false);
  });

  it('requires shopId when type is SHOP', () => {
    expect(toggleFavoriteSchema.safeParse({ type: 'SHOP', shopId: 's1' }).success).toBe(true);
    expect(toggleFavoriteSchema.safeParse({ type: 'SHOP' }).success).toBe(false);
  });

  it('rejects an unknown favorite type', () => {
    expect(toggleFavoriteSchema.safeParse({ type: 'OTHER', petId: 'p1' }).success).toBe(false);
  });
});

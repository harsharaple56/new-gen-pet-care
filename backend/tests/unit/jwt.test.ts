import { signToken, verifyToken } from '../../src/utils/jwt';
import type { JwtPayload } from '../../src/types';

describe('jwt utils', () => {
  const payload: JwtPayload = { userId: 'user-123', role: 'USER' } as JwtPayload;

  it('signs and verifies a token round-trip', () => {
    const token = signToken(payload);
    expect(typeof token).toBe('string');
    expect(token.split('.')).toHaveLength(3);

    const decoded = verifyToken(token);
    expect(decoded.userId).toBe(payload.userId);
    expect(decoded.role).toBe(payload.role);
  });

  it('rejects a tampered token', () => {
    const token = signToken(payload);
    const tampered = token.slice(0, -2) + (token.endsWith('a') ? 'bb' : 'aa');
    expect(() => verifyToken(tampered)).toThrow();
  });

  it('rejects a malformed token', () => {
    expect(() => verifyToken('not-a-jwt')).toThrow();
  });
});

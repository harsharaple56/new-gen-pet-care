import { addMinutes } from '../utils/time';
import { prisma } from '../config/prisma';
import { env } from '../config/env';
import { AppError } from '../utils/AppError';
import { comparePassword, hashPassword } from '../utils/password';
import { signToken } from '../utils/jwt';
import { generateOtp } from '../utils/otp';
import { userRepository } from '../repositories/user.repository';
import { publicUserSelect, type PublicUser } from '../repositories/selectors';
import type { JwtPayload } from '../types';
import type { LoginInput, RegisterInput } from '../validators/auth.validator';

function buildToken(user: { id: string; role: PublicUser['role']; phone: string | null; email: string }) {
  const payload: JwtPayload = {
    userId: user.id,
    role: user.role,
    phone: user.phone,
    email: user.email,
  };
  return signToken(payload);
}

export const authService = {
  async register(input: RegisterInput): Promise<{ user: PublicUser; token: string }> {
    const existing = await userRepository.findByEmail(input.email);
    if (existing) throw AppError.conflict('An account with this email already exists');

    const passwordHash = await hashPassword(input.password);
    const user = await userRepository.create({
      fullName: input.fullName,
      email: input.email,
      phone: input.phone,
      passwordHash,
      // Each new user gets an initial trust profile.
      trustProfile: { create: {} },
    });

    return { user, token: buildToken(user) };
  },

  async login(input: LoginInput): Promise<{ user: PublicUser; token: string }> {
    const user = await userRepository.findByEmail(input.email);
    if (!user) throw AppError.unauthorized('Invalid email or password');

    const valid = await comparePassword(input.password, user.passwordHash);
    if (!valid) throw AppError.unauthorized('Invalid email or password');

    const publicUser = await userRepository.findByIdPublic(user.id);
    return { user: publicUser as PublicUser, token: buildToken(user) };
  },

  /** In development the generated OTP is returned/logged instead of sent by SMS. */
  async sendOtp(phone: string): Promise<{ devOtp?: string }> {
    const otpCode = generateOtp(4);
    const expiresAt = addMinutes(new Date(), env.otpTtlMinutes);

    const user = await prisma.user.findUnique({ where: { phone } });
    await prisma.otpVerification.create({
      data: { phone, otpCode, expiresAt, userId: user?.id },
    });

    if (!env.isProd) {
      // eslint-disable-next-line no-console
      console.log(`[otp] ${phone} -> ${otpCode}`);
      return { devOtp: otpCode };
    }
    return {};
  },

  async verifyOtp(phone: string, otpCode: string): Promise<{ verified: true }> {
    const record = await prisma.otpVerification.findFirst({
      where: { phone, otpCode, isUsed: false },
      orderBy: { createdAt: 'desc' },
    });
    if (!record) throw AppError.badRequest('Invalid OTP code');
    if (record.expiresAt < new Date()) throw AppError.badRequest('OTP has expired');

    await prisma.otpVerification.update({ where: { id: record.id }, data: { isUsed: true } });
    if (record.userId) {
      await prisma.user.update({ where: { id: record.userId }, data: { isPhoneVerified: true } });
    }
    return { verified: true };
  },

  async me(userId: string): Promise<PublicUser> {
    const user = await prisma.user.findUnique({ where: { id: userId }, select: publicUserSelect });
    if (!user) throw AppError.notFound('User not found');
    return user;
  },
};

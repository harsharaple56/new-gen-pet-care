import { userRepository } from '../repositories/user.repository';
import { AppError } from '../utils/AppError';
import type { PublicUser } from '../repositories/selectors';
import type { UpdateLocationInput, UpdateProfileInput } from '../validators/user.validator';

export const userService = {
  async getProfile(userId: string): Promise<PublicUser> {
    const user = await userRepository.findByIdPublic(userId);
    if (!user) throw AppError.notFound('User not found');
    return user;
  },

  updateProfile(userId: string, input: UpdateProfileInput): Promise<PublicUser> {
    return userRepository.update(userId, input);
  },

  updateLocation(userId: string, input: UpdateLocationInput): Promise<PublicUser> {
    return userRepository.update(userId, input);
  },

  updateAvatar(userId: string, avatarUrl: string): Promise<PublicUser> {
    return userRepository.update(userId, { avatarUrl });
  },
};

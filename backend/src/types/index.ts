import type { UserRole } from '@prisma/client';

/** Shape of the decoded JWT payload attached to authenticated requests. */
export interface JwtPayload {
  userId: string;
  role: UserRole;
  phone: string | null;
  email: string;
}

/** Express request augmentation so controllers can read `req.user`. */
declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      user?: JwtPayload;
    }
  }
}

export {};

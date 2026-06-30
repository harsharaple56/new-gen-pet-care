import type { NextFunction, Request, Response } from 'express';
import { AppError } from '../utils/AppError';

/** Requires an authenticated ADMIN user. Use after `authenticate`. */
export function requireAdmin(req: Request, _res: Response, next: NextFunction): void {
  if (!req.user) throw AppError.unauthorized();
  if (req.user.role !== 'ADMIN') {
    throw AppError.forbidden('Admin access required');
  }
  next();
}

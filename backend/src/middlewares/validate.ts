import type { NextFunction, Request, Response } from 'express';
import { ZodError, type ZodSchema } from 'zod';
import { AppError } from '../utils/AppError';

type ValidationTarget = 'body' | 'query' | 'params';

/** Validates and replaces a request segment with the parsed/typed value. */
export function validate(schema: ZodSchema, target: ValidationTarget = 'body') {
  return (req: Request, _res: Response, next: NextFunction): void => {
    try {
      const parsed = schema.parse(req[target]);
      // Query/params objects are read-only getters on some Express versions;
      // assign onto the same reference instead of replacing it.
      Object.assign(req[target] as Record<string, unknown>, parsed);
      next();
    } catch (err) {
      if (err instanceof ZodError) {
        throw AppError.badRequest('Validation failed', err.flatten());
      }
      throw err;
    }
  };
}

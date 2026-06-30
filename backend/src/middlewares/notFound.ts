import type { Request, Response } from 'express';

/** Catch-all 404 handler for unmatched routes. */
export function notFound(req: Request, res: Response): void {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
}

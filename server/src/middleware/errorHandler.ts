import { type Request, type Response, type NextFunction } from 'express';
import { ZodError } from 'zod';
import { ApiError } from '../utils/ApiError';
import { env } from '../config/env';
import { logger } from '../utils/logger';

/** 404 handler for unmatched routes. */
export function notFoundHandler(req: Request, res: Response): void {
  res.status(404).json({
    error: { code: 'not_found', message: `Route not found: ${req.method} ${req.path}` },
  });
}

/**
 * Global error handler. Must be registered last. Converts known error types to
 * clean JSON and hides internals in production.
 */
export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  _next: NextFunction,
): void {
  // Zod validation errors → 400 with field details.
  if (err instanceof ZodError) {
    res.status(400).json({
      error: {
        code: 'validation_error',
        message: 'Request validation failed',
        details: err.issues.map((i) => ({ path: i.path.join('.'), message: i.message })),
      },
    });
    return;
  }

  if (err instanceof ApiError) {
    // Log genuine server faults; 503 (unconfigured integration) is operational.
    if (err.status >= 500 && err.status !== 503) {
      logger.error(`${err.code}: ${err.message}`, err.details);
    }
    res.status(err.status).json({
      error: { code: err.code, message: err.message, ...(err.details ? { details: err.details } : {}) },
    });
    return;
  }

  // Unknown / unexpected error.
  const message = err instanceof Error ? err.message : 'Unknown error';
  logger.error('Unhandled error', err);
  res.status(500).json({
    error: {
      code: 'internal_error',
      message: env.isProduction ? 'An unexpected error occurred' : message,
    },
  });
}

import { type Request, type Response, type NextFunction } from 'express';
import { ApiError } from '../utils/ApiError';

/**
 * Lightweight in-memory fixed-window rate limiter. Adequate for a single
 * instance; for multi-instance deployments back this with Redis instead.
 */

interface Bucket {
  count: number;
  resetAt: number;
}

export function rateLimiter(options: {
  windowMs: number;
  max: number;
  keyPrefix?: string;
}): (req: Request, res: Response, next: NextFunction) => void {
  const buckets = new Map<string, Bucket>();

  // Periodically clear expired buckets to bound memory.
  setInterval(() => {
    const now = Date.now();
    for (const [key, bucket] of buckets.entries()) {
      if (bucket.resetAt < now) buckets.delete(key);
    }
  }, options.windowMs).unref();

  return (req, res, next) => {
    const ip = req.ip ?? req.socket.remoteAddress ?? 'unknown';
    const key = `${options.keyPrefix ?? 'rl'}:${ip}`;
    const now = Date.now();
    let bucket = buckets.get(key);

    if (!bucket || bucket.resetAt < now) {
      bucket = { count: 0, resetAt: now + options.windowMs };
      buckets.set(key, bucket);
    }

    bucket.count += 1;
    const remaining = Math.max(0, options.max - bucket.count);
    res.setHeader('X-RateLimit-Limit', options.max);
    res.setHeader('X-RateLimit-Remaining', remaining);
    res.setHeader('X-RateLimit-Reset', Math.ceil(bucket.resetAt / 1000));

    if (bucket.count > options.max) {
      res.setHeader('Retry-After', Math.ceil((bucket.resetAt - now) / 1000));
      throw new ApiError(429, 'Too many requests, please slow down.', 'rate_limited');
    }
    next();
  };
}

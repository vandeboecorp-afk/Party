import { type Response, type NextFunction } from 'express';
import jwt, { type SignOptions } from 'jsonwebtoken';
import { env } from '../config/env';
import { ApiError } from '../utils/ApiError';
import type { AuthedRequest, AuthUser, JwtPayload, UserRole } from '../types';

/** Sign a short-lived access token. */
export function signAccessToken(user: {
  id: string;
  email: string;
  role: UserRole;
}): string {
  const payload: JwtPayload = {
    sub: user.id,
    email: user.email,
    role: user.role,
    type: 'access',
  };
  return jwt.sign(payload, env.jwt.secret, { expiresIn: env.jwt.expiresIn } as SignOptions);
}

/** Sign a long-lived refresh token. */
export function signRefreshToken(user: {
  id: string;
  email: string;
  role: UserRole;
}): string {
  const payload: JwtPayload = {
    sub: user.id,
    email: user.email,
    role: user.role,
    type: 'refresh',
  };
  return jwt.sign(payload, env.jwt.secret, { expiresIn: env.jwt.refreshExpiresIn } as SignOptions);
}

export function verifyToken(token: string): JwtPayload {
  try {
    return jwt.verify(token, env.jwt.secret) as JwtPayload;
  } catch {
    throw ApiError.unauthorized('Invalid or expired token');
  }
}

function extractToken(req: AuthedRequest): string | null {
  const header = req.headers.authorization;
  if (header?.startsWith('Bearer ')) return header.slice(7);
  return null;
}

/** Require a valid access token; attaches `req.user`. */
export function requireAuth(req: AuthedRequest, _res: Response, next: NextFunction): void {
  const token = extractToken(req);
  if (!token) throw ApiError.unauthorized();
  const payload = verifyToken(token);
  if (payload.type !== 'access') throw ApiError.unauthorized('Access token required');
  req.user = toAuthUser(payload);
  next();
}

/** Attach `req.user` when a token is present, but don't require it. */
export function optionalAuth(req: AuthedRequest, _res: Response, next: NextFunction): void {
  const token = extractToken(req);
  if (token) {
    try {
      const payload = verifyToken(token);
      if (payload.type === 'access') req.user = toAuthUser(payload);
    } catch {
      // ignore — proceed anonymously
    }
  }
  next();
}

/** Require the authenticated user to have the admin role. */
export function requireAdmin(req: AuthedRequest, _res: Response, next: NextFunction): void {
  if (!req.user) throw ApiError.unauthorized();
  if (req.user.role !== 'admin') throw ApiError.forbidden('Admin access required');
  next();
}

function toAuthUser(payload: JwtPayload): AuthUser {
  return { id: payload.sub, email: payload.email, role: payload.role };
}

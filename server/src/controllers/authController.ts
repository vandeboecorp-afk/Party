import { type Response } from 'express';
import { z } from 'zod';
import { userStore } from '../services/userStore';
import { woocommerce } from '../services/woocommerce';
import { signAccessToken, signRefreshToken, verifyToken } from '../middleware/auth';
import { ApiError } from '../utils/ApiError';
import { logger } from '../utils/logger';
import { env } from '../config/env';
import type { AuthedRequest, AuthUser } from '../types';

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  firstName: z.string().min(1).optional(),
  lastName: z.string().min(1).optional(),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

function issueTokens(user: AuthUser) {
  return {
    accessToken: signAccessToken(user),
    refreshToken: signRefreshToken(user),
  };
}

export const authController = {
  /** POST /api/auth/register */
  async register(req: AuthedRequest, res: Response): Promise<void> {
    const body = registerSchema.parse(req.body);

    // Best-effort: create/link a matching WooCommerce customer for order sync.
    let wooCustomerId: number | undefined;
    if (env.woocommerce.url && env.woocommerce.key) {
      try {
        const existing = await woocommerce.findCustomerByEmail(body.email);
        const customer =
          existing ??
          (await woocommerce.createCustomer({
            email: body.email,
            firstName: body.firstName,
            lastName: body.lastName,
          }));
        wooCustomerId = customer.id;
      } catch (err) {
        logger.warn('Could not link WooCommerce customer during registration');
        logger.debug('woo customer link error', err);
      }
    }

    let user: AuthUser;
    try {
      user = await userStore.create({ ...body, wooCustomerId });
    } catch (err) {
      if (err instanceof Error && err.message === 'EMAIL_TAKEN') {
        throw ApiError.conflict('An account with this email already exists');
      }
      throw err;
    }

    res.status(201).json({ data: { user, ...issueTokens(user) } });
  },

  /** POST /api/auth/login */
  async login(req: AuthedRequest, res: Response): Promise<void> {
    const body = loginSchema.parse(req.body);
    const user = await userStore.authenticate(body.email, body.password);
    if (!user) throw ApiError.unauthorized('Invalid email or password');
    res.json({ data: { user, ...issueTokens(user) } });
  },

  /** POST /api/auth/refresh */
  refresh(req: AuthedRequest, res: Response): void {
    const { refreshToken } = z.object({ refreshToken: z.string().min(1) }).parse(req.body);
    const payload = verifyToken(refreshToken);
    if (payload.type !== 'refresh') throw ApiError.unauthorized('Refresh token required');
    const user = userStore.findById(payload.sub);
    if (!user) throw ApiError.unauthorized('User no longer exists');
    res.json({ data: issueTokens(user) });
  },

  /** GET /api/auth/me */
  me(req: AuthedRequest, res: Response): void {
    if (!req.user) throw ApiError.unauthorized();
    const user = userStore.findById(req.user.id);
    if (!user) throw ApiError.unauthorized('User no longer exists');
    res.json({ data: user });
  },
};

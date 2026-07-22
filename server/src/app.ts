import express, { type Express } from 'express';
import 'express-async-errors';
import cors from 'cors';
import helmet from 'helmet';
import { env } from './config/env';
import { requestLogger } from './middleware/requestLogger';
import { rateLimiter } from './middleware/rateLimiter';
import { notFoundHandler, errorHandler } from './middleware/errorHandler';
import apiRoutes from './routes';
import { paymentController } from './controllers/paymentController';
import { webhookController } from './controllers/webhookController';
import { stripeService } from './services/stripe';
import { emailService } from './services/email';
import { cache } from './services/cache';

export function createApp(): Express {
  const app = express();

  app.set('trust proxy', 1);
  app.use(helmet());
  app.use(
    cors({
      origin: env.frontendUrls,
      credentials: true,
      exposedHeaders: ['X-RateLimit-Remaining', 'X-RateLimit-Reset'],
    }),
  );
  app.use(requestLogger);

  // ── Raw-body webhook routes (MUST come before the JSON body parser) ─────────
  // Signature verification needs the exact bytes WooCommerce/Stripe signed.
  app.post(
    '/api/payment/webhook',
    express.raw({ type: 'application/json' }),
    paymentController.webhook,
  );
  app.post(
    '/webhooks/woocommerce',
    express.raw({ type: '*/*' }),
    webhookController.handle,
  );

  // ── Standard JSON API ───────────────────────────────────────────────────────
  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: true }));

  // Global soft rate limit across the API surface.
  app.use('/api', rateLimiter({ windowMs: 60 * 1000, max: 300, keyPrefix: 'api' }));

  // Health / readiness probe.
  app.get('/health', (_req, res) => {
    res.json({
      status: 'ok',
      uptime: process.uptime(),
      services: {
        woocommerce: Boolean(env.woocommerce.url && env.woocommerce.key),
        stripe: stripeService.isConfigured(),
        email: emailService.isConfigured(),
        cache: cache.isReady(),
      },
    });
  });

  app.use('/api', apiRoutes);

  // 404 + centralised error handling (must be last).
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

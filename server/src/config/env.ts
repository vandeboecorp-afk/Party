import dotenv from 'dotenv';

dotenv.config();

/** Parse a comma-separated env var into a trimmed, non-empty string array. */
function list(value: string | undefined): string[] {
  if (!value) return [];
  return value
    .split(',')
    .map((v) => v.trim())
    .filter(Boolean);
}

function num(value: string | undefined, fallback: number): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

export const env = {
  nodeEnv: process.env.NODE_ENV ?? 'development',
  isProduction: process.env.NODE_ENV === 'production',
  port: num(process.env.PORT, 5000),

  frontendUrls: list(process.env.FRONTEND_URL) .length
    ? list(process.env.FRONTEND_URL)
    : ['http://localhost:5173'],

  woocommerce: {
    url: (process.env.WC_URL ?? '').replace(/\/$/, ''),
    key: process.env.WC_KEY ?? '',
    secret: process.env.WC_SECRET ?? '',
    webhookSecret: process.env.WC_WEBHOOK_SECRET ?? '',
  },

  jwt: {
    secret: process.env.JWT_SECRET ?? 'dev-insecure-secret-change-me',
    expiresIn: process.env.JWT_EXPIRES_IN ?? '15m',
    refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN ?? '7d',
  },
  adminEmails: list(process.env.ADMIN_EMAILS).map((e) => e.toLowerCase()),

  stripe: {
    secretKey: process.env.STRIPE_SECRET_KEY ?? '',
    webhookSecret: process.env.STRIPE_WEBHOOK_SECRET ?? '',
  },

  email: {
    sendgridApiKey: process.env.SENDGRID_API_KEY ?? '',
    from: process.env.EMAIL_FROM ?? 'info@partyplanetbrandon.com',
    fromName: process.env.EMAIL_FROM_NAME ?? 'Party Planet Brandon',
    adminNotify: process.env.ADMIN_NOTIFY_EMAIL ?? 'info@partyplanetbrandon.com',
  },

  redis: {
    url: process.env.REDIS_URL ?? '',
  },
  cacheTtlSeconds: num(process.env.CACHE_TTL_SECONDS, 120),
};

/**
 * Warn (but don't crash) when optional integrations are unconfigured, so the
 * server can still boot in a partial/dev setup.
 */
export function reportConfig(logger: {
  warn: (msg: string) => void;
  info: (msg: string) => void;
}): void {
  if (!env.woocommerce.url || !env.woocommerce.key || !env.woocommerce.secret) {
    logger.warn('WooCommerce credentials missing — product/order endpoints will error until configured.');
  }
  if (!env.stripe.secretKey) {
    logger.warn('STRIPE_SECRET_KEY missing — payment endpoints return 503.');
  }
  if (!env.email.sendgridApiKey) {
    logger.warn('SENDGRID_API_KEY missing — emails are logged to console instead of sent.');
  }
  if (!env.redis.url) {
    logger.info('REDIS_URL missing — using in-memory cache (single-instance only).');
  }
  if (env.jwt.secret === 'dev-insecure-secret-change-me') {
    logger.warn('JWT_SECRET not set — using an insecure development default.');
  }
}

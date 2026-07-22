import { createServer } from 'http';
import { createApp } from './app';
import { env, reportConfig } from './config/env';
import { logger } from './utils/logger';
import { cache } from './services/cache';
import { initSocket } from './sockets';

async function bootstrap(): Promise<void> {
  reportConfig(logger);

  // Connect cache (Redis or in-memory fallback) before serving traffic.
  await cache.connect();

  const app = createApp();
  const server = createServer(app);

  // Attach Socket.io to the same HTTP server.
  initSocket(server);

  server.listen(env.port, () => {
    logger.info(`Party Planet Brandon API listening on http://localhost:${env.port} (${env.nodeEnv})`);
    logger.info(`CORS allowed origins: ${env.frontendUrls.join(', ')}`);
  });

  // ── Graceful shutdown ────────────────────────────────────────────────────────
  const shutdown = async (signal: string): Promise<void> => {
    logger.info(`${signal} received — shutting down gracefully...`);
    server.close(() => logger.info('HTTP server closed.'));
    await cache.disconnect();
    process.exit(0);
  };
  process.on('SIGTERM', () => void shutdown('SIGTERM'));
  process.on('SIGINT', () => void shutdown('SIGINT'));

  process.on('unhandledRejection', (reason) => {
    logger.error('Unhandled promise rejection', reason);
  });
}

bootstrap().catch((err) => {
  logger.error('Fatal error during startup', err);
  process.exit(1);
});

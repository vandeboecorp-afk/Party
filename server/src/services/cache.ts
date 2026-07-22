import { createClient, type RedisClientType } from 'redis';
import { env } from '../config/env';
import { logger } from '../utils/logger';

/**
 * Cache abstraction. Uses Redis when REDIS_URL is configured; otherwise falls
 * back to an in-process Map with TTL sweeping. The public API is identical so
 * callers never branch on which backend is active.
 */

interface MemoryEntry {
  value: string;
  expiresAt: number;
}

class Cache {
  private redis: RedisClientType | null = null;
  private memory = new Map<string, MemoryEntry>();
  private ready = false;

  async connect(): Promise<void> {
    if (!env.redis.url) {
      // In-memory mode. Periodically sweep expired keys.
      setInterval(() => this.sweep(), 60_000).unref();
      this.ready = true;
      return;
    }
    try {
      this.redis = createClient({ url: env.redis.url });
      this.redis.on('error', (err) => logger.error('Redis error', err));
      await this.redis.connect();
      this.ready = true;
      logger.info('Connected to Redis.');
    } catch (err) {
      logger.warn('Redis connection failed — falling back to in-memory cache.');
      logger.error('Redis connect error', err);
      this.redis = null;
      this.ready = true;
    }
  }

  async get<T>(key: string): Promise<T | null> {
    try {
      const raw = this.redis
        ? await this.redis.get(key)
        : this.getMemory(key);
      return raw ? (JSON.parse(raw) as T) : null;
    } catch {
      return null;
    }
  }

  async set(key: string, value: unknown, ttlSeconds = env.cacheTtlSeconds): Promise<void> {
    const raw = JSON.stringify(value);
    try {
      if (this.redis) {
        await this.redis.set(key, raw, { EX: ttlSeconds });
      } else {
        this.memory.set(key, { value: raw, expiresAt: Date.now() + ttlSeconds * 1000 });
      }
    } catch (err) {
      logger.error('Cache set failed', err);
    }
  }

  /** Delete keys matching a glob-ish prefix (e.g. "products:*"). */
  async invalidate(pattern: string): Promise<void> {
    try {
      if (this.redis) {
        const keys = await this.redis.keys(pattern);
        if (keys.length) await this.redis.del(keys);
      } else {
        const prefix = pattern.replace(/\*$/, '');
        for (const key of this.memory.keys()) {
          if (key.startsWith(prefix)) this.memory.delete(key);
        }
      }
      logger.debug(`Cache invalidated: ${pattern}`);
    } catch (err) {
      logger.error('Cache invalidate failed', err);
    }
  }

  /**
   * Read-through helper: return cached value or run `producer`, cache, return.
   */
  async remember<T>(key: string, ttlSeconds: number, producer: () => Promise<T>): Promise<T> {
    const cached = await this.get<T>(key);
    if (cached !== null) return cached;
    const value = await producer();
    await this.set(key, value, ttlSeconds);
    return value;
  }

  async disconnect(): Promise<void> {
    if (this.redis) await this.redis.quit();
  }

  isReady(): boolean {
    return this.ready;
  }

  private getMemory(key: string): string | null {
    const entry = this.memory.get(key);
    if (!entry) return null;
    if (entry.expiresAt < Date.now()) {
      this.memory.delete(key);
      return null;
    }
    return entry.value;
  }

  private sweep(): void {
    const now = Date.now();
    for (const [key, entry] of this.memory.entries()) {
      if (entry.expiresAt < now) this.memory.delete(key);
    }
  }
}

export const cache = new Cache();

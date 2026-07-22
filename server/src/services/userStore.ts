import { randomBytes, randomUUID, scrypt, timingSafeEqual } from 'crypto';
import { promisify } from 'util';
import { env } from '../config/env';
import type { AuthUser, UserRole } from '../types';

/**
 * In-memory user store with scrypt password hashing.
 *
 * NOTE: This is a reference implementation so auth works out of the box with no
 * external database. For production, back this with Postgres/MySQL (or delegate
 * entirely to WooCommerce customers). The hashing and API surface are designed
 * so only the storage layer needs to change.
 */

const scryptAsync = promisify(scrypt);

interface StoredUser extends AuthUser {
  passwordHash: string;
}

const usersById = new Map<string, StoredUser>();
const usersByEmail = new Map<string, StoredUser>();

async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16).toString('hex');
  const derived = (await scryptAsync(password, salt, 64)) as Buffer;
  return `${salt}:${derived.toString('hex')}`;
}

async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const [salt, key] = stored.split(':');
  if (!salt || !key) return false;
  const derived = (await scryptAsync(password, salt, 64)) as Buffer;
  const keyBuffer = Buffer.from(key, 'hex');
  return keyBuffer.length === derived.length && timingSafeEqual(keyBuffer, derived);
}

function roleFor(email: string): UserRole {
  return env.adminEmails.includes(email.toLowerCase()) ? 'admin' : 'customer';
}

function publicUser(u: StoredUser): AuthUser {
  const { passwordHash: _passwordHash, ...rest } = u;
  return rest;
}

export const userStore = {
  async create(params: {
    email: string;
    password: string;
    firstName?: string;
    lastName?: string;
    wooCustomerId?: number;
  }): Promise<AuthUser> {
    const email = params.email.toLowerCase();
    if (usersByEmail.has(email)) {
      throw new Error('EMAIL_TAKEN');
    }
    const user: StoredUser = {
      id: randomUUID(),
      email,
      firstName: params.firstName,
      lastName: params.lastName,
      role: roleFor(email),
      wooCustomerId: params.wooCustomerId,
      passwordHash: await hashPassword(params.password),
    };
    usersById.set(user.id, user);
    usersByEmail.set(email, user);
    return publicUser(user);
  },

  async authenticate(email: string, password: string): Promise<AuthUser | null> {
    const user = usersByEmail.get(email.toLowerCase());
    if (!user) return null;
    const ok = await verifyPassword(password, user.passwordHash);
    return ok ? publicUser(user) : null;
  },

  findById(id: string): AuthUser | null {
    const user = usersById.get(id);
    return user ? publicUser(user) : null;
  },

  findByEmail(email: string): AuthUser | null {
    const user = usersByEmail.get(email.toLowerCase());
    return user ? publicUser(user) : null;
  },
};

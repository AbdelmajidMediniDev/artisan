import crypto from 'crypto';
import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { db } from './db.js';
import type { Artisan, Product, UserRole } from '../src/types/index.js';

const RUNTIME_FALLBACK_SECRET = crypto.randomBytes(32).toString('hex');
const JWT_ISSUER = 'artisan.tn';

function getJwtSecret(): string {
  return process.env.JWT_SECRET?.trim() || RUNTIME_FALLBACK_SECRET;
}

export interface AuthPayload {
  userId: string;
  role: UserRole;
  artisanId?: string;
}

export interface AuthenticatedRequest extends Request {
  auth?: AuthPayload;
}

export function signToken(payload: AuthPayload): string {
  return jwt.sign(payload, getJwtSecret(), {
    expiresIn: '7d',
    algorithm: 'HS256',
    issuer: JWT_ISSUER,
  });
}

export function verifyToken(token: string): AuthPayload | null {
  try {
    const decoded = jwt.verify(token, getJwtSecret(), {
      algorithms: ['HS256'],
      issuer: JWT_ISSUER,
    }) as Partial<AuthPayload>;
    if (
      !decoded ||
      typeof decoded.userId !== 'string' ||
      (decoded.role !== 'customer' && decoded.role !== 'seller' && decoded.role !== 'admin')
    ) {
      return null;
    }
    return {
      userId: decoded.userId,
      role: decoded.role,
      artisanId: typeof decoded.artisanId === 'string' ? decoded.artisanId : undefined,
    };
  } catch {
    return null;
  }
}

export async function optionalAuth(req: AuthenticatedRequest, _res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (header && header.startsWith('Bearer ')) {
    const token = header.slice(7).trim();
    const payload = verifyToken(token);
    if (payload) {
      const user = await db.findUserById(payload.userId);
      if (user && user.active) {
        req.auth = {
          userId: user.id,
          role: user.role,
          artisanId: user.artisanId,
        };
      }
    }
  }
  next();
}

export async function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentification requise.' });
    return;
  }
  const token = header.slice(7).trim();
  const payload = verifyToken(token);
  if (!payload) {
    res.status(401).json({ error: 'Session expirée ou invalide.' });
    return;
  }
  const user = await db.findUserById(payload.userId);
  if (!user || !user.active) {
    res.status(403).json({ error: 'Compte introuvable ou désactivé.' });
    return;
  }
  req.auth = {
    userId: user.id,
    role: user.role,
    artisanId: user.artisanId,
  };
  next();
}

export function requireRole(...roles: UserRole[]) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.auth) {
      res.status(401).json({ error: 'Authentification requise.' });
      return;
    }
    if (!roles.includes(req.auth.role)) {
      res.status(403).json({ error: 'Accès non autorisé pour ce rôle.' });
      return;
    }
    next();
  };
}

export function isSafeId(val: unknown): val is string {
  return typeof val === 'string' && /^[a-zA-Z0-9_-]{2,80}$/.test(val.trim());
}

export function isValidEmail(val: unknown): val is string {
  if (typeof val !== 'string') return false;
  const trimmed = val.trim();
  if (trimmed.length < 5 || trimmed.length > 150) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed);
}

export function asString(val: unknown, maxLen = 500): string | null {
  if (typeof val !== 'string') return null;
  const trimmed = val.trim();
  if (!trimmed || trimmed.length > maxLen) return null;
  return trimmed;
}

export function asOptionalString(val: unknown, maxLen = 1000): string {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, maxLen);
}

export function asPositiveNumber(val: unknown, min = 0, max = 1000000): number | null {
  if (typeof val === 'object' || typeof val === 'boolean') return null;
  const num = typeof val === 'number' ? val : Number(val);
  if (!Number.isFinite(num) || num < min || num > max) return null;
  return num;
}

export function sanitizeStringArray(val: unknown, maxItems = 12, maxLen = 60): string[] | null {
  if (!Array.isArray(val)) return null;
  const out: string[] = [];
  for (const item of val) {
    if (typeof item === 'string') {
      const cleaned = item.trim().slice(0, maxLen);
      if (cleaned && !out.includes(cleaned)) out.push(cleaned);
      if (out.length >= maxItems) break;
    }
  }
  return out.length > 0 ? out : null;
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

export function asSafeImageUrl(val: unknown): string | undefined {
  if (typeof val !== 'string') return undefined;
  const trimmed = val.trim();
  if (!trimmed || trimmed.length > 500) return undefined;
  if (trimmed.includes('..') || trimmed.includes('\\') || /[\r\n\0]/.test(trimmed)) {
    return undefined;
  }
  if (trimmed.startsWith('/uploads/') || trimmed.startsWith('/src/assets/images/')) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:') {
      return parsed.toString();
    }
  } catch {
    return undefined;
  }
  return undefined;
}

export function asSafeImageArray(val: unknown, maxItems = 6): string[] | undefined {
  if (!Array.isArray(val)) return undefined;
  const cleaned: string[] = [];
  for (const item of val) {
    const safe = asSafeImageUrl(item);
    if (safe && !cleaned.includes(safe)) {
      cleaned.push(safe);
    }
    if (cleaned.length >= maxItems) break;
  }
  return cleaned.length > 0 ? cleaned : undefined;
}

// Strip internal commercial/account fields from public artisan endpoints
export function sanitizeArtisanPublic<T extends Artisan>(artisan: T) {
  const { commissionRate: _comm, userId: _uid, ...publicArtisan } = artisan;
  return publicArtisan;
}

// Strip internal reviewer userIds from public product endpoints
export function sanitizeProductPublic(product: Product) {
  return {
    ...product,
    reviews: product.reviews.map(({ userId: _uid, ...rev }) => rev),
  };
}

// Sliding-window memory rate limiter
export function createRateLimiter({
  windowMs,
  max,
  message = 'Trop de requêtes. Veuillez patienter avant de réessayer.',
}: {
  windowMs: number;
  max: number;
  message?: string;
}) {
  const hits = new Map<string, number[]>();

  // Periodic cleanup to keep memory bounded
  const cleanupTimer = setInterval(() => {
    const cutoff = Date.now() - windowMs;
    for (const [key, timestamps] of hits.entries()) {
      const fresh = timestamps.filter((t) => t > cutoff);
      if (fresh.length === 0) hits.delete(key);
      else hits.set(key, fresh);
    }
  }, Math.max(windowMs, 60_000));
  cleanupTimer.unref?.();

  return (req: Request, res: Response, next: NextFunction) => {
    const forwarded = req.headers['x-forwarded-for'];
    const rawIp = Array.isArray(forwarded)
      ? forwarded[0]
      : typeof forwarded === 'string'
      ? forwarded.split(',')[0].trim()
      : req.ip || 'unknown';
    const key = `${rawIp}:${req.baseUrl}${req.path}`;
    const now = Date.now();
    const cutoff = now - windowMs;
    const recent = (hits.get(key) || []).filter((t) => t > cutoff);

    if (recent.length >= max) {
      const retryAfter = Math.max(1, Math.ceil((recent[0] + windowMs - now) / 1000));
      res.setHeader('Retry-After', String(retryAfter));
      res.status(429).json({ error: message });
      return;
    }

    recent.push(now);
    hits.set(key, recent);
    next();
  };
}

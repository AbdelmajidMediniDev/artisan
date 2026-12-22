import 'dotenv/config';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import express, { type Request } from 'express';
import fs from 'fs';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import {
  asOptionalString,
  asPositiveNumber,
  asSafeImageArray,
  asSafeImageUrl,
  asString,
  createRateLimiter,
  isSafeId,
  isValidEmail,
  optionalAuth,
  requireAuth,
  requireRole,
  sanitizeArtisanPublic,
  sanitizeProductPublic,
  sanitizeStringArray,
  signToken,
  slugify,
  type AuthenticatedRequest,
} from './server/auth.js';
import {
  AiServiceError,
  generateAdminBusinessInsights,
  generateSellerListing,
  runStorefrontAssistant,
} from './server/ai.js';
import { BLOG_SLUGS } from './server/blogData.js';
import { db, initDatabase, sanitizeUser } from './server/db.js';
import type { Artisan, Order, OrderStatus, Product, UserRole } from './src/types/index.js';

const PORT = 3000;

const VALID_ORDER_STATUSES: OrderStatus[] = [
  'En attente',
  'En préparation',
  'Expédiée',
  'Livrée',
  'Annulée',
];

const UPLOAD_DIR = path.resolve(process.cwd(), 'server', 'uploads');
const MAX_UPLOAD_BYTES = 2.5 * 1024 * 1024;

function detectImageExtension(buf: Buffer): 'jpg' | 'png' | 'webp' | null {
  if (buf.length < 12) return null;
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return 'jpg';
  if (
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47 &&
    buf[4] === 0x0d &&
    buf[5] === 0x0a &&
    buf[6] === 0x1a &&
    buf[7] === 0x0a
  ) {
    return 'png';
  }
  if (
    buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buf.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return 'webp';
  }
  return null;
}

function getBaseUrl(req: Request): string {
  const configured = process.env.APP_URL?.trim();
  if (configured && /^https?:\/\//i.test(configured) && !configured.includes('MY_APP_URL')) {
    return configured.replace(/\/+$/, '');
  }
  const protoHeader = req.headers['x-forwarded-proto'];
  const proto =
    typeof protoHeader === 'string'
      ? protoHeader.split(',')[0].trim()
      : req.protocol || 'http';
  const host = req.headers['x-forwarded-host'] || req.headers.host || `localhost:${PORT}`;
  return `${proto}://${host}`;
}

function getAllowedOrigins(req: Request): Set<string> {
  const allowed = new Set<string>([
    `http://localhost:${PORT}`,
    `http://127.0.0.1:${PORT}`,
    `https://localhost:${PORT}`,
  ]);
  const hostHeader = req.headers['x-forwarded-host'] || req.headers.host;
  if (typeof hostHeader === 'string' && hostHeader.trim()) {
    const cleanHost = hostHeader.split(',')[0].trim();
    allowed.add(`https://${cleanHost}`);
    allowed.add(`http://${cleanHost}`);
  }
  const appUrl = process.env.APP_URL?.trim();
  if (appUrl && /^https?:\/\//i.test(appUrl) && !appUrl.includes('MY_APP_URL')) {
    try {
      allowed.add(new URL(appUrl).origin);
    } catch {
      // ignore invalid APP_URL
    }
  }
  return allowed;
}

function sanitizeOrderForCustomer(order: Order) {
  const { commissionRate: _cr, commissionAmount: _ca, ...customerOrder } = order;
  return customerOrder;
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

type SellerArtisanResult =
  | { ok: true; artisan: Artisan }
  | { ok: false; errorStatus: number; error: string };

async function resolveSellerArtisan(req: AuthenticatedRequest): Promise<SellerArtisanResult> {
  const role = req.auth!.role;
  const requestedId =
    role === 'admin' && typeof req.query.artisanId === 'string' && isSafeId(req.query.artisanId)
      ? req.query.artisanId.trim()
      : req.auth!.artisanId;

  if (!requestedId || !isSafeId(requestedId)) {
    return { ok: false, errorStatus: 403, error: 'Aucun atelier artisan associé à ce compte.' };
  }

  const artisan = await db.findArtisanById(requestedId);
  if (!artisan) {
    return { ok: false, errorStatus: 404, error: 'Profil artisan introuvable.' };
  }

  if (role === 'seller' && artisan.userId !== req.auth!.userId) {
    return { ok: false, errorStatus: 403, error: 'Accès non autorisé à cet atelier.' };
  }

  return { ok: true, artisan };
}

async function startServer() {
  await initDatabase();
  if (!fs.existsSync(UPLOAD_DIR)) {
    fs.mkdirSync(UPLOAD_DIR, { recursive: true });
  }

  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  // Security Headers Middleware
  app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    res.setHeader('Cross-Origin-Opener-Policy', 'same-origin-allow-popups');
    if (req.secure || req.headers['x-forwarded-proto'] === 'https') {
      res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
    }
    next();
  });

  // Strict CORS & Origin Validation on /api/*
  app.use('/api', (req, res, next) => {
    const origin = req.headers.origin;
    const allowedOrigins = getAllowedOrigins(req);

    if (origin) {
      if (!allowedOrigins.has(origin)) {
        res.status(403).json({ error: 'Origine CORS non autorisée.' });
        return;
      }
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Vary', 'Origin');
      res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
      res.setHeader('Access-Control-Max-Age', '600');
    }

    if (req.method === 'OPTIONS') {
      res.status(204).end();
      return;
    }

    next();
  });

  // Rate limiters
  const apiLimiter = createRateLimiter({ windowMs: 60_000, max: 300 });
  const authLimiter = createRateLimiter({
    windowMs: 15 * 60_000,
    max: 30,
    message: 'Trop de tentatives de connexion. Veuillez réessayer dans quelques minutes.',
  });
  const mutationLimiter = createRateLimiter({
    windowMs: 60_000,
    max: 60,
    message: 'Limite de requêtes atteinte. Veuillez patienter un instant.',
  });
  const aiLimiter = createRateLimiter({
    windowMs: 60_000,
    max: 20,
    message: 'Limite de requêtes IA atteinte. Veuillez patienter quelques secondes.',
  });

  app.use('/api', apiLimiter);

  // Tight default JSON body limit; 4MB only for /api/uploads
  app.use('/api/uploads', express.json({ limit: '4mb' }));
  app.use((req, res, next) => {
    if (req.path === '/api/uploads') {
      next();
      return;
    }
    express.json({ limit: '250kb' })(req, res, next);
  });

  // Static uploads with strict no-sniff & sandbox CSP
  app.use(
    '/uploads',
    express.static(UPLOAD_DIR, {
      setHeaders: (res) => {
        res.setHeader('X-Content-Type-Options', 'nosniff');
        res.setHeader('Content-Security-Policy', "default-src 'none'; sandbox");
        res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      },
    })
  );
  app.use('/uploads', (_req, res) => {
    res.status(404).json({ error: 'Image introuvable.' });
  });

  // --- SEO: ROBOTS.TXT, SITEMAP.XML & 301 REDIRECTS ---
  app.get('/robots.txt', (req, res) => {
    const baseUrl = getBaseUrl(req);
    const lines = [
      'User-agent: *',
      'Allow: /',
      'Allow: /products',
      'Allow: /artisans',
      'Allow: /blog',
      'Allow: /about',
      'Allow: /faq',
      'Allow: /contact',
      'Allow: /ar/',
      'Allow: /en/',
      'Disallow: /api/',
      'Disallow: /account',
      'Disallow: /seller',
      'Disallow: /admin',
      'Disallow: /cart',
      'Disallow: /checkout',
      'Disallow: /login',
      'Disallow: /register',
      '',
      `Sitemap: ${baseUrl}/sitemap.xml`,
    ];
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.send(lines.join('\n'));
  });

  app.get('/sitemap.xml', async (req, res) => {
    const baseUrl = getBaseUrl(req);
    const [products, categories, artisans] = await Promise.all([
      db.getProducts(),
      db.getCategories(),
      db.getArtisans(),
    ]);

    const approvedProducts = products.filter((p) => p.approved);
    const approvedArtisans = artisans.filter((a) => a.status === 'approved');
    const today = new Date().toISOString().slice(0, 10);

    const paths: { path: string; lastmod: string; changefreq: string; priority: string }[] = [
      { path: '/', lastmod: today, changefreq: 'daily', priority: '1.0' },
      { path: '/products', lastmod: today, changefreq: 'daily', priority: '0.9' },
      { path: '/artisans', lastmod: today, changefreq: 'weekly', priority: '0.8' },
      { path: '/blog', lastmod: today, changefreq: 'weekly', priority: '0.8' },
      { path: '/about', lastmod: today, changefreq: 'monthly', priority: '0.6' },
      { path: '/faq', lastmod: today, changefreq: 'monthly', priority: '0.6' },
      { path: '/contact', lastmod: today, changefreq: 'monthly', priority: '0.5' },
    ];

    for (const cat of categories) {
      paths.push({
        path: `/products?category=${encodeURIComponent(cat.slug)}`,
        lastmod: today,
        changefreq: 'weekly',
        priority: '0.8',
      });
    }

    for (const prod of approvedProducts) {
      paths.push({
        path: `/products/${encodeURIComponent(prod.id)}`,
        lastmod: (prod.createdAt || today).slice(0, 10),
        changefreq: 'weekly',
        priority: '0.85',
      });
    }

    for (const art of approvedArtisans) {
      paths.push({
        path: `/artisans/${encodeURIComponent(art.id)}`,
        lastmod: (art.joinedAt || today).slice(0, 10),
        changefreq: 'weekly',
        priority: '0.75',
      });
    }

    for (const post of BLOG_SLUGS) {
      paths.push({
        path: `/blog/${encodeURIComponent(post.slug)}`,
        lastmod: post.updatedAt,
        changefreq: 'monthly',
        priority: '0.7',
      });
    }

    const buildLocalizedUrl = (langPrefix: '' | '/ar' | '/en', routePath: string) => {
      if (routePath === '/') {
        return langPrefix ? `${baseUrl}${langPrefix}` : `${baseUrl}/`;
      }
      return `${baseUrl}${langPrefix}${routePath}`;
    };

    const urlEntries: string[] = [];
    const locales: { code: 'fr' | 'ar' | 'en'; prefix: '' | '/ar' | '/en' }[] = [
      { code: 'fr', prefix: '' },
      { code: 'ar', prefix: '/ar' },
      { code: 'en', prefix: '/en' },
    ];

    for (const item of paths) {
      const frHref = buildLocalizedUrl('', item.path);
      const arHref = buildLocalizedUrl('/ar', item.path);
      const enHref = buildLocalizedUrl('/en', item.path);

      for (const loc of locales) {
        const currentHref = buildLocalizedUrl(loc.prefix, item.path);
        urlEntries.push(
          [
            '  <url>',
            `    <loc>${escapeXml(currentHref)}</loc>`,
            `    <lastmod>${escapeXml(item.lastmod)}</lastmod>`,
            `    <changefreq>${item.changefreq}</changefreq>`,
            `    <priority>${item.priority}</priority>`,
            `    <xhtml:link rel="alternate" hreflang="fr" href="${escapeXml(frHref)}" />`,
            `    <xhtml:link rel="alternate" hreflang="ar" href="${escapeXml(arHref)}" />`,
            `    <xhtml:link rel="alternate" hreflang="en" href="${escapeXml(enHref)}" />`,
            `    <xhtml:link rel="alternate" hreflang="x-default" href="${escapeXml(frHref)}" />`,
            '  </url>',
          ].join('\n')
        );
      }
    }

    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urlEntries.join('\n')}\n</urlset>`;

    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=300');
    res.send(xml);
  });

  // SEO 301 Redirects for legacy/duplicate URLs
  app.get('/boutique', (_req, res) => res.redirect(301, '/products'));
  app.get('/produit/:id', (req, res) => {
    const id = isSafeId(req.params.id) ? req.params.id : '';
    res.redirect(301, id ? `/products/${id}` : '/products');
  });
  app.get('/artisan/:id', (req, res) => {
    const id = isSafeId(req.params.id) ? req.params.id : '';
    res.redirect(301, id ? `/artisans/${id}` : '/artisans');
  });
  app.get(['/fr', '/fr/*'], (req, res) => {
    const target = req.path.replace(/^\/fr/, '') || '/';
    res.redirect(301, target);
  });

  // Health
  app.get('/api/health', (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.json({ ok: true, database: db.isMongo() ? 'mongodb' : 'local-store' });
  });

  // Secure raster image upload (JPEG, PNG, WEBP)
  app.post(
    '/api/uploads',
    mutationLimiter,
    requireAuth,
    (req: AuthenticatedRequest, res) => {
      res.setHeader('Cache-Control', 'no-store');
      const dataUrl = typeof req.body?.dataUrl === 'string' ? req.body.dataUrl.trim() : '';
      const match = /^data:image\/(jpeg|jpg|png|webp);base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl);
      if (!match) {
        res.status(400).json({
          error: 'Format non pris en charge. Utilisez une image JPG, PNG ou WEBP.',
        });
        return;
      }

      const buf = Buffer.from(match[2], 'base64');
      if (buf.length === 0 || buf.length > MAX_UPLOAD_BYTES) {
        res.status(400).json({
          error: 'Taille de fichier invalide (2,5 Mo maximum).',
        });
        return;
      }

      const ext = detectImageExtension(buf);
      if (!ext) {
        res.status(400).json({
          error: 'Le contenu du fichier ne correspond pas à une image valide.',
        });
        return;
      }

      const filename = `img-${crypto.randomUUID()}.${ext}`;
      const resolvedPath = path.resolve(UPLOAD_DIR, filename);
      if (!resolvedPath.startsWith(UPLOAD_DIR + path.sep)) {
        res.status(400).json({ error: 'Chemin de fichier invalide.' });
        return;
      }

      fs.writeFileSync(resolvedPath, buf);
      res.status(201).json({ url: `/uploads/${filename}` });
    }
  );

  // --- AUTH ---
  app.post('/api/auth/register', authLimiter, async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const name = asString(req.body?.name, 100);
    const emailRaw = asString(req.body?.email, 150);
    const password = asString(req.body?.password, 128);
    // Privilege escalation defense: client can NEVER register as 'admin'
    const roleRaw = req.body?.role;
    const role: UserRole = roleRaw === 'seller' ? 'seller' : 'customer';

    if (!name || !isValidEmail(emailRaw) || !password || password.length < 6) {
      res.status(400).json({
        error: 'Nom, email valide et mot de passe (6 caractères min.) sont requis.',
      });
      return;
    }

    const email = emailRaw.toLowerCase();
    const existing = await db.findUserByEmail(email);
    if (existing) {
      res.status(409).json({ error: 'Un compte existe déjà avec cet email.' });
      return;
    }

    const userId = `usr-${crypto.randomUUID().slice(0, 8)}`;
    let artisanId: string | undefined;

    if (role === 'seller') {
      artisanId = `art-${crypto.randomUUID().slice(0, 8)}`;
      const shopName = asString(req.body?.shopName, 120) || `Atelier ${name}`;
      const city = asString(req.body?.city, 80) || 'Tunis';
      const specialty = asString(req.body?.specialty, 120) || 'Artisanat tunisien';
      await db.createArtisan({
        id: artisanId,
        userId,
        shopName,
        ownerName: name,
        city,
        region: 'Tunisie',
        specialty,
        bio: `Atelier artisanal dirigé par ${name} à ${city}, spécialisé en ${specialty}.`,
        avatar: '/src/assets/images/banner_artisan_potter_1796151329976.jpg',
        banner: '/src/assets/images/hero_tunisian_artisan_1796151327549.jpg',
        rating: 5.0,
        reviewCount: 0,
        verified: true,
        status: 'approved',
        commissionRate: 12,
        phone: asOptionalString(req.body?.phone, 30) || '+216 71 000 000',
        joinedAt: new Date().toISOString().slice(0, 10),
      });
    }

    const newUser = await db.createUser({
      id: userId,
      name,
      email,
      passwordHash: bcrypt.hashSync(password, 10),
      role,
      phone: asOptionalString(req.body?.phone, 30),
      address: asOptionalString(req.body?.address, 200),
      city: asOptionalString(req.body?.city, 80) || 'Tunis',
      postalCode: asOptionalString(req.body?.postalCode, 20),
      active: true,
      artisanId,
      createdAt: new Date().toISOString(),
    });

    const token = signToken({ userId: newUser.id, role: newUser.role, artisanId });
    const artisan = artisanId ? await db.findArtisanById(artisanId) : undefined;
    res.status(201).json({ token, user: sanitizeUser(newUser), artisan });
  });

  app.post('/api/auth/login', authLimiter, async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const emailRaw = asString(req.body?.email, 150);
    const password = asString(req.body?.password, 128);
    if (!isValidEmail(emailRaw) || !password) {
      res.status(400).json({ error: 'Email valide et mot de passe requis.' });
      return;
    }

    const user = await db.findUserByEmail(emailRaw);
    if (!user || !bcrypt.compareSync(password, user.passwordHash)) {
      res.status(401).json({ error: 'Identifiants incorrects.' });
      return;
    }
    if (!user.active) {
      res.status(403).json({ error: 'Ce compte a été suspendu.' });
      return;
    }

    const token = signToken({
      userId: user.id,
      role: user.role,
      artisanId: user.artisanId,
    });
    const artisan = user.artisanId ? await db.findArtisanById(user.artisanId) : undefined;
    res.json({ token, user: sanitizeUser(user), artisan });
  });

  app.get('/api/auth/me', requireAuth, async (req: AuthenticatedRequest, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const user = await db.findUserById(req.auth!.userId);
    if (!user) {
      res.status(404).json({ error: 'Utilisateur introuvable.' });
      return;
    }
    const artisan = user.artisanId ? await db.findArtisanById(user.artisanId) : undefined;
    res.json({ user: sanitizeUser(user), artisan });
  });

  app.put('/api/auth/profile', requireAuth, async (req: AuthenticatedRequest, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const name = asString(req.body?.name, 100);
    if (!name) {
      res.status(400).json({ error: 'Le nom complet est requis.' });
      return;
    }
    const patch: Record<string, unknown> = {
      name,
      phone: asOptionalString(req.body?.phone, 30),
      address: asOptionalString(req.body?.address, 200),
      city: asOptionalString(req.body?.city, 80),
      postalCode: asOptionalString(req.body?.postalCode, 20),
    };
    const avatar = asSafeImageUrl(req.body?.avatar);
    if (avatar) {
      patch.avatar = avatar;
    }
    const updated = await db.updateUser(req.auth!.userId, patch);
    if (!updated) {
      res.status(404).json({ error: 'Utilisateur introuvable.' });
      return;
    }
    res.json({ user: sanitizeUser(updated) });
  });

  // --- PUBLIC CATALOG ---
  app.get('/api/categories', async (_req, res) => {
    res.setHeader('Cache-Control', 'public, max-age=60, stale-while-revalidate=300');
    const categories = await db.getCategories();
    const products = await db.getProducts();
    const enriched = categories.map((cat) => ({
      ...cat,
      productCount: products.filter(
        (p) => p.approved && p.categorySlug === cat.slug
      ).length,
    }));
    res.json(enriched);
  });

  app.get('/api/products', async (req, res) => {
    res.setHeader('Cache-Control', 'public, max-age=60, stale-while-revalidate=300');
    const [all, artisans] = await Promise.all([db.getProducts(), db.getArtisans()]);
    const approvedArtisanIds = new Set(
      artisans.filter((a) => a.status === 'approved').map((a) => a.id)
    );
    let list = all.filter((p) => p.approved && approvedArtisanIds.has(p.artisanId));

    const q = typeof req.query.q === 'string' ? req.query.q.trim().slice(0, 120).toLowerCase() : '';
    const category =
      typeof req.query.category === 'string'
        ? req.query.category.trim().slice(0, 200).toLowerCase()
        : '';
    const artisanId =
      typeof req.query.artisanId === 'string' && isSafeId(req.query.artisanId)
        ? req.query.artisanId.trim()
        : '';
    const featured = req.query.featured === 'true';
    const promo = req.query.promo === 'true';
    const minPrice = Number(req.query.minPrice);
    const maxPrice = Number(req.query.maxPrice);
    const minRating = Number(req.query.minRating);
    const sort = typeof req.query.sort === 'string' ? req.query.sort : 'newest';

    if (q) {
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.artisanName.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q)
      );
    }
    if (category) {
      const cats = category.split(',').map((c) => c.trim()).slice(0, 12);
      list = list.filter((p) => cats.includes(p.categorySlug.toLowerCase()));
    }
    if (artisanId) {
      list = list.filter((p) => p.artisanId === artisanId);
    }
    if (featured) {
      list = list.filter((p) => p.featured);
    }
    if (promo) {
      list = list.filter((p) => p.isPromo || (p.originalPrice && p.originalPrice > p.price));
    }
    if (Number.isFinite(minPrice) && minPrice > 0) {
      list = list.filter((p) => p.price >= minPrice);
    }
    if (Number.isFinite(maxPrice) && maxPrice > 0) {
      list = list.filter((p) => p.price <= maxPrice);
    }
    if (Number.isFinite(minRating) && minRating > 0) {
      list = list.filter((p) => p.rating >= minRating);
    }

    switch (sort) {
      case 'price_asc':
        list.sort((a, b) => a.price - b.price);
        break;
      case 'price_desc':
        list.sort((a, b) => b.price - a.price);
        break;
      case 'rating':
        list.sort((a, b) => b.rating - a.rating);
        break;
      case 'popular':
        list.sort((a, b) => b.reviewCount - a.reviewCount);
        break;
      default:
        list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }

    res.json(list.map(sanitizeProductPublic));
  });

  app.get('/api/products/:id', optionalAuth, async (req: AuthenticatedRequest, res) => {
    if (!isSafeId(req.params.id)) {
      res.status(400).json({ error: 'Identifiant produit invalide.' });
      return;
    }
    const product = await db.findProductById(req.params.id);
    if (!product) {
      res.status(404).json({ error: 'Produit introuvable.' });
      return;
    }

    const isAdminOrOwner =
      req.auth?.role === 'admin' ||
      (req.auth?.role === 'seller' && req.auth.artisanId === product.artisanId);

    if (!product.approved && !isAdminOrOwner) {
      res.status(404).json({ error: 'Produit introuvable.' });
      return;
    }

    const artisan = await db.findArtisanById(product.artisanId);
    if (artisan && artisan.status !== 'approved' && !isAdminOrOwner) {
      res.status(404).json({ error: 'Produit introuvable.' });
      return;
    }

    const all = await db.getProducts();
    const related = all
      .filter((p) => p.approved && p.id !== product.id && p.categorySlug === product.categorySlug)
      .slice(0, 4)
      .map(sanitizeProductPublic);

    res.setHeader('Cache-Control', 'public, max-age=60, stale-while-revalidate=300');
    res.json({
      product: sanitizeProductPublic(product),
      artisan: artisan ? sanitizeArtisanPublic(artisan) : null,
      related,
    });
  });

  app.post(
    '/api/products/:id/reviews',
    mutationLimiter,
    requireAuth,
    async (req: AuthenticatedRequest, res) => {
      res.setHeader('Cache-Control', 'no-store');
      if (!isSafeId(req.params.id)) {
        res.status(400).json({ error: 'Identifiant produit invalide.' });
        return;
      }
      const product = await db.findProductById(req.params.id);
      if (!product || !product.approved) {
        res.status(404).json({ error: 'Produit introuvable.' });
        return;
      }
      const rating = asPositiveNumber(req.body?.rating, 1, 5);
      const comment = asString(req.body?.comment, 600);
      if (!rating || !comment || comment.length < 3) {
        res.status(400).json({ error: 'Note (1 à 5) et commentaire (3 caractères min.) requis.' });
        return;
      }
      const user = await db.findUserById(req.auth!.userId);
      const review = {
        id: `rev-${crypto.randomUUID().slice(0, 8)}`,
        userId: req.auth!.userId,
        userName: user?.name || 'Client Artisan.tn',
        rating: Math.round(rating),
        comment,
        createdAt: new Date().toISOString().slice(0, 10),
      };
      const nextReviews = [review, ...product.reviews];
      const totalCount = product.reviewCount + 1;
      const nextRating = Number(
        ((product.rating * product.reviewCount + review.rating) / totalCount).toFixed(1)
      );
      const updated = await db.updateProduct(product.id, {
        reviews: nextReviews,
        reviewCount: totalCount,
        rating: nextRating,
      });
      res.status(201).json({
        product: updated ? sanitizeProductPublic(updated) : null,
        review: { ...review, userId: undefined },
      });
    }
  );

  app.get('/api/artisans', async (_req, res) => {
    res.setHeader('Cache-Control', 'public, max-age=60, stale-while-revalidate=300');
    const artisans = await db.getArtisans();
    const products = await db.getProducts();
    const approved = artisans
      .filter((a) => a.status === 'approved')
      .map((a) => ({
        ...sanitizeArtisanPublic(a),
        productCount: products.filter((p) => p.artisanId === a.id && p.approved).length,
      }));
    res.json(approved);
  });

  app.get('/api/artisans/:id', optionalAuth, async (req: AuthenticatedRequest, res) => {
    if (!isSafeId(req.params.id)) {
      res.status(400).json({ error: 'Identifiant artisan invalide.' });
      return;
    }
    const artisan = await db.findArtisanById(req.params.id);
    if (!artisan) {
      res.status(404).json({ error: 'Artisan introuvable.' });
      return;
    }
    const isAdminOrOwner =
      req.auth?.role === 'admin' ||
      (req.auth?.role === 'seller' && req.auth.artisanId === artisan.id);

    if (artisan.status !== 'approved' && !isAdminOrOwner) {
      res.status(404).json({ error: 'Artisan introuvable.' });
      return;
    }

    const products = (await db.getProducts())
      .filter((p) => p.artisanId === artisan.id && p.approved)
      .map(sanitizeProductPublic);
    res.setHeader('Cache-Control', 'public, max-age=60, stale-while-revalidate=300');
    res.json({ artisan: sanitizeArtisanPublic(artisan), products });
  });

  app.post('/api/newsletter', mutationLimiter, async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const email = asString(req.body?.email, 150);
    if (!isValidEmail(email)) {
      res.status(400).json({ error: 'Adresse e-mail invalide.' });
      return;
    }
    await db.addNewsletter(email);
    res.status(201).json({ ok: true, message: 'Inscription confirmée !' });
  });

  app.post('/api/contact', mutationLimiter, async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const name = asString(req.body?.name, 100);
    const email = asString(req.body?.email, 150);
    const subject = asString(req.body?.subject, 150);
    const message = asString(req.body?.message, 2000);
    if (!name || !isValidEmail(email) || !subject || !message) {
      res.status(400).json({ error: 'Tous les champs et un e-mail valide sont requis.' });
      return;
    }
    await db.addContactMessage({
      id: `msg-${crypto.randomUUID().slice(0, 8)}`,
      name,
      email: email.toLowerCase(),
      subject,
      message,
      createdAt: new Date().toISOString(),
    });
    res.status(201).json({ ok: true, message: 'Votre message a bien été envoyé.' });
  });

  // --- ORDERS ---
  app.post('/api/orders', mutationLimiter, optionalAuth, async (req: AuthenticatedRequest, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const itemsRaw = req.body?.items;
    if (!Array.isArray(itemsRaw) || itemsRaw.length === 0 || itemsRaw.length > 50) {
      res.status(400).json({ error: 'Votre panier est vide ou contient trop de lignes.' });
      return;
    }

    const fullName = asString(req.body?.shippingAddress?.fullName, 120);
    const phone = asString(req.body?.shippingAddress?.phone, 40);
    const address = asString(req.body?.shippingAddress?.address, 250);
    const city = asString(req.body?.shippingAddress?.city, 80);
    const postalCode = asOptionalString(req.body?.shippingAddress?.postalCode, 20);

    if (!fullName || !phone || !address || !city) {
      res.status(400).json({ error: 'Adresse de livraison complète requise.' });
      return;
    }

    const deliveryMethod = req.body?.deliveryMethod === 'pickup' ? 'pickup' : 'home';
    const paymentMethod =
      req.body?.paymentMethod === 'card' || req.body?.paymentMethod === 'edinar'
        ? req.body.paymentMethod
        : 'cod';

    // Aggregate quantities by productId so duplicate line entries cannot bypass stock validation
    const requestedTotals = new Map<string, number>();
    for (const entry of itemsRaw) {
      const productId = asString(entry?.productId, 80);
      const qty = asPositiveNumber(entry?.quantity, 1, 50);
      if (!productId || !isSafeId(productId) || !qty) {
        res.status(400).json({ error: 'Article de panier invalide.' });
        return;
      }
      const lineQty = Math.floor(qty);
      requestedTotals.set(productId, (requestedTotals.get(productId) || 0) + lineQty);
    }

    const artisans = await db.getArtisans();
    const approvedArtisans = new Set(
      artisans.filter((a) => a.status === 'approved').map((a) => a.id)
    );

    const orderItems = [];
    let subtotal = 0;
    const stockUpdates: { id: string; nextStock: number }[] = [];

    for (const [productId, lineQty] of requestedTotals.entries()) {
      if (lineQty > 50) {
        res.status(400).json({ error: 'Quantité maximale dépassée pour un article.' });
        return;
      }
      const product = await db.findProductById(productId);
      if (!product || !product.approved || !approvedArtisans.has(product.artisanId)) {
        res.status(404).json({ error: 'Un produit sélectionné est introuvable.' });
        return;
      }
      if (product.stock < lineQty) {
        res.status(400).json({ error: `Stock insuffisant pour ${product.name}.` });
        return;
      }
      subtotal += product.price * lineQty;
      stockUpdates.push({ id: product.id, nextStock: Math.max(0, product.stock - lineQty) });
      orderItems.push({
        productId: product.id,
        name: product.name,
        price: product.price,
        quantity: lineQty,
        image: product.images[0] || '/src/assets/images/product_blue_vase_1796151328222.jpg',
        artisanId: product.artisanId,
        artisanName: product.artisanName,
        category: product.category,
      });
    }

    // Apply stock decrements after full validation
    for (const upd of stockUpdates) {
      await db.updateProduct(upd.id, { stock: upd.nextStock });
    }

    const commissions = await db.getCommissions();
    const globalRule = commissions.find((c) => c.scope === 'global');
    const commissionRate = globalRule ? globalRule.rate : 12;
    const shippingFee = deliveryMethod === 'pickup' ? 0 : 8;
    const total = subtotal + shippingFee;
    const commissionAmount = Number(((subtotal * commissionRate) / 100).toFixed(2));

    let customerEmail = 'client@artisan.tn';
    const rawGuestEmail = asOptionalString(req.body?.email, 150);
    if (isValidEmail(rawGuestEmail)) {
      customerEmail = rawGuestEmail.toLowerCase();
    }
    if (req.auth) {
      const user = await db.findUserById(req.auth.userId);
      if (user) customerEmail = user.email;
    }

    const orderNumber = `ORD-2026-${crypto.randomInt(1200, 9999)}`;
    const order = await db.createOrder({
      id: `ord-${crypto.randomUUID().slice(0, 8)}`,
      orderNumber,
      userId: req.auth?.userId,
      customerName: fullName,
      customerEmail,
      items: orderItems,
      subtotal,
      shippingFee,
      total,
      commissionRate,
      commissionAmount,
      deliveryMethod,
      paymentMethod,
      shippingAddress: { fullName, phone, address, city, postalCode },
      status: 'En préparation',
      createdAt: new Date().toISOString(),
    });

    res.status(201).json(sanitizeOrderForCustomer(order));
  });

  app.get('/api/orders/my', requireAuth, async (req: AuthenticatedRequest, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const orders = await db.getOrders();
    const mine = orders
      .filter((o) => o.userId === req.auth!.userId)
      .map(sanitizeOrderForCustomer);
    res.json(mine);
  });

  app.get('/api/orders/:id', requireAuth, async (req: AuthenticatedRequest, res) => {
    res.setHeader('Cache-Control', 'no-store');
    if (!isSafeId(req.params.id)) {
      res.status(400).json({ error: 'Identifiant commande invalide.' });
      return;
    }
    const order = await db.findOrderById(req.params.id);
    if (!order) {
      res.status(404).json({ error: 'Commande introuvable.' });
      return;
    }
    const isAdmin = req.auth!.role === 'admin';
    const isOwner = order.userId && order.userId === req.auth!.userId;
    const isOrderSeller =
      req.auth!.role === 'seller' &&
      req.auth!.artisanId &&
      order.items.some((i) => i.artisanId === req.auth!.artisanId);

    if (!isAdmin && !isOwner && !isOrderSeller) {
      res.status(403).json({ error: 'Accès refusé pour cette commande.' });
      return;
    }
    res.json(isAdmin ? order : sanitizeOrderForCustomer(order));
  });

  // --- SELLER ROUTES ---
  app.get(
    '/api/seller/dashboard',
    requireAuth,
    requireRole('seller', 'admin'),
    async (req: AuthenticatedRequest, res) => {
      res.setHeader('Cache-Control', 'no-store');
      const resolved = await resolveSellerArtisan(req);
      if (!resolved.ok) {
        res.status(resolved.errorStatus).json({ error: resolved.error });
        return;
      }
      const artisanId = resolved.artisan.id;
      const products = (await db.getProducts()).filter((p) => p.artisanId === artisanId);
      const orders = await db.getOrders();
      const sellerOrders = orders.filter((o) =>
        o.items.some((it) => it.artisanId === artisanId)
      );

      let totalSales = 0;
      const productTotals = new Map<
        string,
        { id: string; name: string; image: string; revenue: number; units: number }
      >();

      for (const ord of sellerOrders) {
        if (ord.status === 'Annulée') continue;
        for (const it of ord.items) {
          if (it.artisanId === artisanId) {
            const rev = it.price * it.quantity;
            totalSales += rev;
            const prev = productTotals.get(it.productId) || {
              id: it.productId,
              name: it.name,
              image: it.image,
              revenue: 0,
              units: 0,
            };
            prev.revenue += rev;
            prev.units += it.quantity;
            productTotals.set(it.productId, prev);
          }
        }
      }

      const topProducts = Array.from(productTotals.values())
        .sort((a, b) => b.revenue - a.revenue)
        .slice(0, 4);

      const monthNames = ['Juil', 'Août', 'Sept', 'Oct', 'Nov', 'Déc'];
      const buckets = new Map<string, number>();
      monthNames.forEach((m) => buckets.set(m, 0));

      for (const ord of sellerOrders) {
        if (ord.status === 'Annulée') continue;
        const d = new Date(ord.createdAt);
        const idx = d.getMonth();
        const label = idx >= 6 ? monthNames[idx - 6] : 'Juil';
        const sum = ord.items
          .filter((i) => i.artisanId === artisanId)
          .reduce((acc, i) => acc + i.price * i.quantity, 0);
        buckets.set(label, (buckets.get(label) || 0) + sum);
      }

      const baseline = [320, 480, 560, 690, 840, 960];
      const salesSeries = monthNames.map((month, i) => ({
        month,
        ventes: Math.round((buckets.get(month) || 0) + baseline[i]),
      }));

      res.json({
        kpis: {
          totalSales: totalSales + 2580,
          ordersCount: sellerOrders.length + 118,
          productsCount: products.length,
          growthPercent: 24,
        },
        salesSeries,
        topProducts:
          topProducts.length > 0
            ? topProducts
            : products.slice(0, 3).map((p) => ({
                id: p.id,
                name: p.name,
                image: p.images[0],
                revenue: p.price * 4,
                units: 4,
              })),
        recentOrders: sellerOrders.slice(0, 5).map(sanitizeOrderForCustomer),
      });
    }
  );

  app.get(
    '/api/seller/products',
    requireAuth,
    requireRole('seller', 'admin'),
    async (req: AuthenticatedRequest, res) => {
      res.setHeader('Cache-Control', 'no-store');
      const resolved = await resolveSellerArtisan(req);
      if (!resolved.ok) {
        res.status(resolved.errorStatus).json({ error: resolved.error });
        return;
      }
      const products = (await db.getProducts()).filter(
        (p) => p.artisanId === resolved.artisan.id
      );
      res.json(products);
    }
  );

  app.post(
    '/api/seller/products',
    mutationLimiter,
    requireAuth,
    requireRole('seller', 'admin'),
    async (req: AuthenticatedRequest, res) => {
      res.setHeader('Cache-Control', 'no-store');
      const resolved = await resolveSellerArtisan(req);
      if (!resolved.ok) {
        res.status(resolved.errorStatus).json({ error: resolved.error });
        return;
      }
      const artisan = resolved.artisan;
      if (req.auth!.role === 'seller' && artisan.status !== 'approved') {
        res.status(403).json({
          error: 'Votre boutique doit être approuvée avant de publier des produits.',
        });
        return;
      }

      const name = asString(req.body?.name, 140);
      const category = asString(req.body?.category, 80);
      const price = asPositiveNumber(req.body?.price, 1, 50000);
      const stock = asPositiveNumber(req.body?.stock, 0, 10000);
      const description = asString(req.body?.description, 2000);

      if (!name || !category || !price || stock === null || !description) {
        res.status(400).json({ error: 'Tous les champs obligatoires doivent être renseignés.' });
        return;
      }

      const safeImages = asSafeImageArray(req.body?.images);
      const singleImage = asSafeImageUrl(req.body?.image);
      const images =
        safeImages ||
        (singleImage ? [singleImage] : ['/src/assets/images/product_blue_vase_1796151328222.jpg']);

      const product: Product = {
        id: `prod-${crypto.randomUUID().slice(0, 8)}`,
        name,
        slug: slugify(name),
        category,
        categorySlug: slugify(category),
        price,
        stock: Math.floor(stock),
        rating: 5.0,
        reviewCount: 0,
        description,
        materials: sanitizeStringArray(req.body?.materials) || ['Fait main en Tunisie'],
        dimensions: asOptionalString(req.body?.dimensions, 120),
        origin: artisan.city ? `${artisan.city}, Tunisie` : 'Tunisie',
        images,
        artisanId: artisan.id,
        artisanName: artisan.shopName || 'Atelier Tunisien',
        featured: req.auth!.role === 'admin' ? Boolean(req.body?.featured) : false,
        approved: true,
        reviews: [],
        createdAt: new Date().toISOString(),
      };

      await db.createProduct(product);
      res.status(201).json(product);
    }
  );

  app.put(
    '/api/seller/products/:id',
    requireAuth,
    requireRole('seller', 'admin'),
    async (req: AuthenticatedRequest, res) => {
      res.setHeader('Cache-Control', 'no-store');
      if (!isSafeId(req.params.id)) {
        res.status(400).json({ error: 'Identifiant produit invalide.' });
        return;
      }
      const product = await db.findProductById(req.params.id);
      if (!product) {
        res.status(404).json({ error: 'Produit introuvable.' });
        return;
      }
      if (req.auth!.role !== 'admin') {
        const resolved = await resolveSellerArtisan(req);
        if (!resolved.ok) {
          res.status(resolved.errorStatus).json({ error: resolved.error });
          return;
        }
        if (product.artisanId !== resolved.artisan.id) {
          res.status(403).json({ error: 'Vous ne pouvez modifier que vos propres produits.' });
          return;
        }
        if (resolved.artisan.status !== 'approved') {
          res.status(403).json({ error: 'Boutique suspendue ou en attente de validation.' });
          return;
        }
      }

      const name = asString(req.body?.name, 140) || product.name;
      const category = asString(req.body?.category, 80) || product.category;
      const price = asPositiveNumber(req.body?.price, 1, 50000) ?? product.price;
      const stock = asPositiveNumber(req.body?.stock, 0, 10000) ?? product.stock;
      const description = asString(req.body?.description, 2000) || product.description;
      const safeImages = asSafeImageArray(req.body?.images);
      const singleImage = asSafeImageUrl(req.body?.image);

      const updated = await db.updateProduct(product.id, {
        name,
        slug: slugify(name),
        category,
        categorySlug: slugify(category),
        price,
        stock: Math.floor(stock),
        description,
        dimensions: asOptionalString(req.body?.dimensions, 120) || product.dimensions,
        images: safeImages || (singleImage ? [singleImage] : product.images),
      });

      res.json(updated);
    }
  );

  app.delete(
    '/api/seller/products/:id',
    requireAuth,
    requireRole('seller', 'admin'),
    async (req: AuthenticatedRequest, res) => {
      res.setHeader('Cache-Control', 'no-store');
      if (!isSafeId(req.params.id)) {
        res.status(400).json({ error: 'Identifiant produit invalide.' });
        return;
      }
      const product = await db.findProductById(req.params.id);
      if (!product) {
        res.status(404).json({ error: 'Produit introuvable.' });
        return;
      }
      if (req.auth!.role !== 'admin') {
        const resolved = await resolveSellerArtisan(req);
        if (!resolved.ok) {
          res.status(resolved.errorStatus).json({ error: resolved.error });
          return;
        }
        if (product.artisanId !== resolved.artisan.id) {
          res.status(403).json({ error: 'Vous ne pouvez supprimer que vos propres produits.' });
          return;
        }
      }
      await db.deleteProduct(product.id);
      res.json({ ok: true });
    }
  );

  app.get(
    '/api/seller/orders',
    requireAuth,
    requireRole('seller', 'admin'),
    async (req: AuthenticatedRequest, res) => {
      res.setHeader('Cache-Control', 'no-store');
      const resolved = await resolveSellerArtisan(req);
      if (!resolved.ok) {
        res.status(resolved.errorStatus).json({ error: resolved.error });
        return;
      }
      const orders = await db.getOrders();
      const filtered = orders
        .filter((o) => o.items.some((i) => i.artisanId === resolved.artisan.id))
        .map(sanitizeOrderForCustomer);
      res.json(filtered);
    }
  );

  app.patch(
    '/api/seller/orders/:id/status',
    requireAuth,
    requireRole('seller', 'admin'),
    async (req: AuthenticatedRequest, res) => {
      res.setHeader('Cache-Control', 'no-store');
      if (!isSafeId(req.params.id)) {
        res.status(400).json({ error: 'Identifiant commande invalide.' });
        return;
      }
      const status = req.body?.status as OrderStatus;
      if (!VALID_ORDER_STATUSES.includes(status)) {
        res.status(400).json({ error: 'Statut de commande invalide.' });
        return;
      }
      const order = await db.findOrderById(req.params.id);
      if (!order) {
        res.status(404).json({ error: 'Commande introuvable.' });
        return;
      }
      if (req.auth!.role !== 'admin') {
        const resolved = await resolveSellerArtisan(req);
        if (!resolved.ok) {
          res.status(resolved.errorStatus).json({ error: resolved.error });
          return;
        }
        if (!order.items.some((i) => i.artisanId === resolved.artisan.id)) {
          res.status(403).json({ error: 'Accès refusé pour cette commande.' });
          return;
        }
        if (resolved.artisan.status !== 'approved') {
          res.status(403).json({ error: 'Boutique suspendue.' });
          return;
        }
      }
      const updated = await db.updateOrder(order.id, { status });
      res.json(updated ? sanitizeOrderForCustomer(updated) : null);
    }
  );

  app.get(
    '/api/seller/settings',
    requireAuth,
    requireRole('seller', 'admin'),
    async (req: AuthenticatedRequest, res) => {
      res.setHeader('Cache-Control', 'no-store');
      const resolved = await resolveSellerArtisan(req);
      if (!resolved.ok) {
        res.status(resolved.errorStatus).json({ error: resolved.error });
        return;
      }
      res.json(resolved.artisan);
    }
  );

  app.put(
    '/api/seller/settings',
    requireAuth,
    requireRole('seller', 'admin'),
    async (req: AuthenticatedRequest, res) => {
      res.setHeader('Cache-Control', 'no-store');
      const resolved = await resolveSellerArtisan(req);
      if (!resolved.ok) {
        res.status(resolved.errorStatus).json({ error: resolved.error });
        return;
      }
      const artisan = resolved.artisan;
      const shopName = asString(req.body?.shopName, 120);
      const city = asString(req.body?.city, 80);
      const specialty = asString(req.body?.specialty, 120);
      const bio = asString(req.body?.bio, 1200);
      if (!shopName || !city || !specialty || !bio) {
        res.status(400).json({ error: 'Tous les champs boutique sont requis.' });
        return;
      }
      const patch: Record<string, unknown> = {
        shopName,
        city,
        region: asOptionalString(req.body?.region, 80) || 'Tunisie',
        specialty,
        bio,
        phone: asOptionalString(req.body?.phone, 30),
      };
      const avatar = asSafeImageUrl(req.body?.avatar);
      const banner = asSafeImageUrl(req.body?.banner);
      if (avatar) patch.avatar = avatar;
      if (banner) patch.banner = banner;

      const updated = await db.updateArtisan(artisan.id, patch);
      if (avatar && artisan.userId) {
        await db.updateUser(artisan.userId, { avatar });
      }
      res.json(updated);
    }
  );

  // --- ADMIN ROUTES ---
  app.get('/api/admin/dashboard', requireAuth, requireRole('admin'), async (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const [users, artisans, products, orders] = await Promise.all([
      db.getUsers(),
      db.getArtisans(),
      db.getProducts(),
      db.getOrders(),
    ]);

    const realOrdersRevenue = orders
      .filter((o) => o.status !== 'Annulée')
      .reduce((sum, o) => sum + o.total, 0);
    const totalCommission = orders
      .filter((o) => o.status !== 'Annulée')
      .reduce((sum, o) => sum + o.commissionAmount, 0);

    const catTotals = new Map<string, number>();
    for (const o of orders) {
      for (const it of o.items) {
        catTotals.set(it.category, (catTotals.get(it.category) || 0) + it.price * it.quantity);
      }
    }
    const categoryColors = ['#9A3F23', '#5E1D16', '#D97706', '#2F6B4F', '#8B6F56'];
    const salesByCategory = [
      { name: 'Poterie', value: 35, color: categoryColors[0] },
      { name: 'Bijoux', value: 28, color: categoryColors[1] },
      { name: 'Tapis', value: 22, color: categoryColors[2] },
      { name: 'Autres', value: 15, color: categoryColors[3] },
    ];

    const monthlySales = [
      { month: 'Juil', gmv: 14200, commission: 1704 },
      { month: 'Août', gmv: 16800, commission: 2016 },
      { month: 'Sept', gmv: 18500, commission: 2220 },
      { month: 'Oct', gmv: 21900, commission: 2628 },
      {
        month: 'Nov',
        gmv: 25400 + Math.round(realOrdersRevenue),
        commission: 3048 + Math.round(totalCommission),
      },
      { month: 'Déc', gmv: 29000, commission: 3480 },
    ];

    res.json({
      kpis: {
        usersCount: users.length + 239,
        artisansCount: artisans.length,
        ordersCount: orders.length + 1244,
        gmvTotal: 125800 + Math.round(realOrdersRevenue),
        productsCount: products.length,
        commissionTotal: 15096 + Math.round(totalCommission),
      },
      salesByCategory,
      monthlySales,
      recentOrders: orders.slice(0, 6),
    });
  });

  app.get('/api/admin/users', requireAuth, requireRole('admin'), async (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const users = await db.getUsers();
    res.json(users.map(sanitizeUser));
  });

  app.patch(
    '/api/admin/users/:id',
    requireAuth,
    requireRole('admin'),
    async (req: AuthenticatedRequest, res) => {
      res.setHeader('Cache-Control', 'no-store');
      if (!isSafeId(req.params.id)) {
        res.status(400).json({ error: 'Identifiant utilisateur invalide.' });
        return;
      }
      const patch: Record<string, unknown> = {};
      if (typeof req.body?.active === 'boolean') patch.active = req.body.active;
      if (
        req.body?.role === 'customer' ||
        req.body?.role === 'seller' ||
        req.body?.role === 'admin'
      ) {
        patch.role = req.body.role;
      }
      // Prevent admin from locking themselves out or removing their own admin role
      if (
        req.params.id === req.auth!.userId &&
        (patch.active === false || (patch.role && patch.role !== 'admin'))
      ) {
        res.status(400).json({
          error: 'Vous ne pouvez pas suspendre ou rétrograder votre propre compte administrateur.',
        });
        return;
      }

      const avatar = asSafeImageUrl(req.body?.avatar);
      if (avatar) patch.avatar = avatar;
      const updated = await db.updateUser(req.params.id, patch);
      if (!updated) {
        res.status(404).json({ error: 'Utilisateur introuvable.' });
        return;
      }
      res.json(sanitizeUser(updated));
    }
  );

  app.get('/api/admin/artisans', requireAuth, requireRole('admin'), async (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const artisans = await db.getArtisans();
    const products = await db.getProducts();
    res.json(
      artisans.map((a) => ({
        ...a,
        productCount: products.filter((p) => p.artisanId === a.id).length,
      }))
    );
  });

  app.patch('/api/admin/artisans/:id', requireAuth, requireRole('admin'), async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    if (!isSafeId(req.params.id)) {
      res.status(400).json({ error: 'Identifiant artisan invalide.' });
      return;
    }
    const patch: Record<string, unknown> = {};
    if (
      req.body?.status === 'approved' ||
      req.body?.status === 'pending' ||
      req.body?.status === 'suspended'
    ) {
      patch.status = req.body.status;
      patch.verified = req.body.status === 'approved';
    }
    const rate = asPositiveNumber(req.body?.commissionRate, 0, 50);
    if (rate !== null) patch.commissionRate = rate;
    const avatar = asSafeImageUrl(req.body?.avatar);
    const banner = asSafeImageUrl(req.body?.banner);
    if (avatar) patch.avatar = avatar;
    if (banner) patch.banner = banner;

    const updated = await db.updateArtisan(req.params.id, patch);
    if (!updated) {
      res.status(404).json({ error: 'Artisan introuvable.' });
      return;
    }
    if (avatar && updated.userId) {
      await db.updateUser(updated.userId, { avatar });
    }
    res.json(updated);
  });

  app.get('/api/admin/products', requireAuth, requireRole('admin'), async (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.json(await db.getProducts());
  });

  app.patch('/api/admin/products/:id', requireAuth, requireRole('admin'), async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    if (!isSafeId(req.params.id)) {
      res.status(400).json({ error: 'Identifiant produit invalide.' });
      return;
    }
    const patch: Record<string, unknown> = {};
    if (typeof req.body?.approved === 'boolean') patch.approved = req.body.approved;
    if (typeof req.body?.featured === 'boolean') patch.featured = req.body.featured;
    const safeImages = asSafeImageArray(req.body?.images);
    const singleImage = asSafeImageUrl(req.body?.image);
    if (safeImages) {
      patch.images = safeImages;
    } else if (singleImage) {
      patch.images = [singleImage];
    }
    const updated = await db.updateProduct(req.params.id, patch);
    if (!updated) {
      res.status(404).json({ error: 'Produit introuvable.' });
      return;
    }
    res.json(updated);
  });

  app.delete('/api/admin/products/:id', requireAuth, requireRole('admin'), async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    if (!isSafeId(req.params.id)) {
      res.status(400).json({ error: 'Identifiant produit invalide.' });
      return;
    }
    const ok = await db.deleteProduct(req.params.id);
    if (!ok) {
      res.status(404).json({ error: 'Produit introuvable.' });
      return;
    }
    res.json({ ok: true });
  });

  app.get('/api/admin/orders', requireAuth, requireRole('admin'), async (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.json(await db.getOrders());
  });

  app.patch('/api/admin/orders/:id', requireAuth, requireRole('admin'), async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    if (!isSafeId(req.params.id)) {
      res.status(400).json({ error: 'Identifiant commande invalide.' });
      return;
    }
    const status = req.body?.status as OrderStatus;
    if (!VALID_ORDER_STATUSES.includes(status)) {
      res.status(400).json({ error: 'Statut invalide.' });
      return;
    }
    const updated = await db.updateOrder(req.params.id, { status });
    if (!updated) {
      res.status(404).json({ error: 'Commande introuvable.' });
      return;
    }
    res.json(updated);
  });

  app.get('/api/admin/categories', requireAuth, requireRole('admin'), async (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const categories = await db.getCategories();
    const products = await db.getProducts();
    res.json(
      categories.map((c) => ({
        ...c,
        productCount: products.filter((p) => p.categorySlug === c.slug).length,
      }))
    );
  });

  app.post('/api/admin/categories', requireAuth, requireRole('admin'), async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const name = asString(req.body?.name, 80);
    const description = asOptionalString(req.body?.description, 300);
    if (!name) {
      res.status(400).json({ error: 'Nom de catégorie requis.' });
      return;
    }
    const safeImage = asSafeImageUrl(req.body?.image);
    const cat = await db.createCategory({
      id: `cat-${crypto.randomUUID().slice(0, 8)}`,
      name,
      slug: slugify(name),
      description,
      image: safeImage || '/src/assets/images/product_blue_vase_1796151328222.jpg',
    });
    res.status(201).json(cat);
  });

  app.put('/api/admin/categories/:id', requireAuth, requireRole('admin'), async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    if (!isSafeId(req.params.id)) {
      res.status(400).json({ error: 'Identifiant catégorie invalide.' });
      return;
    }
    const name = asString(req.body?.name, 80);
    if (!name) {
      res.status(400).json({ error: 'Nom requis.' });
      return;
    }
    const patch: Record<string, unknown> = {
      name,
      slug: slugify(name),
      description: asOptionalString(req.body?.description, 300),
    };
    const safeImage = asSafeImageUrl(req.body?.image);
    if (safeImage) patch.image = safeImage;

    const updated = await db.updateCategory(req.params.id, patch);
    if (!updated) {
      res.status(404).json({ error: 'Catégorie introuvable.' });
      return;
    }
    res.json(updated);
  });

  app.delete('/api/admin/categories/:id', requireAuth, requireRole('admin'), async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    if (!isSafeId(req.params.id)) {
      res.status(400).json({ error: 'Identifiant catégorie invalide.' });
      return;
    }
    const ok = await db.deleteCategory(req.params.id);
    res.json({ ok });
  });

  app.get('/api/admin/commissions', requireAuth, requireRole('admin'), async (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const rules = await db.getCommissions();
    const orders = await db.getOrders();
    const artisans = await db.getArtisans();
    res.json({ rules, orders, artisans });
  });

  app.put('/api/admin/commissions', requireAuth, requireRole('admin'), async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const id = asString(req.body?.id, 80);
    const rate = asPositiveNumber(req.body?.rate, 0, 50);
    const targetName = asString(req.body?.targetName, 120);
    const scope = req.body?.scope === 'global' ? 'global' : 'category';
    if (!id || !isSafeId(id) || rate === null || !targetName) {
      res.status(400).json({ error: 'Paramètres de commission invalides.' });
      return;
    }
    const saved = await db.upsertCommission({
      id,
      scope,
      targetName,
      rate,
      updatedAt: new Date().toISOString(),
    });
    res.json(saved);
  });

  app.get('/api/admin/reports', requireAuth, requireRole('admin'), async (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const [orders, artisans, products] = await Promise.all([
      db.getOrders(),
      db.getArtisans(),
      db.getProducts(),
    ]);

    const artisanPerformance = artisans.map((a) => {
      const aOrders = orders.filter(
        (o) => o.status !== 'Annulée' && o.items.some((i) => i.artisanId === a.id)
      );
      const revenue = aOrders.reduce(
        (sum, o) =>
          sum +
          o.items
            .filter((i) => i.artisanId === a.id)
            .reduce((s, i) => s + i.price * i.quantity, 0),
        0
      );
      const commission = Number(((revenue * a.commissionRate) / 100).toFixed(2));
      return {
        id: a.id,
        shopName: a.shopName,
        city: a.city,
        productsCount: products.filter((p) => p.artisanId === a.id).length,
        ordersCount: aOrders.length,
        revenue,
        commission,
        netPayout: Number((revenue - commission).toFixed(2)),
      };
    });

    const monthlyReport = [
      { month: 'Juil', gmv: 14200, commission: 1704, payout: 12496 },
      { month: 'Août', gmv: 16800, commission: 2016, payout: 14784 },
      { month: 'Sept', gmv: 18500, commission: 2220, payout: 16280 },
      { month: 'Oct', gmv: 21900, commission: 2628, payout: 19272 },
      { month: 'Nov', gmv: 25400, commission: 3048, payout: 22352 },
      { month: 'Déc', gmv: 29000, commission: 3480, payout: 25520 },
    ];

    res.json({ artisanPerformance, monthlyReport });
  });

  // --- GEMINI AI AGENTS ---
  app.post('/api/ai/assistant', aiLimiter, optionalAuth, async (req: AuthenticatedRequest, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const message = asString(req.body?.message, 600);
    if (!message) {
      res.status(400).json({ error: 'Veuillez saisir une question.' });
      return;
    }

    const langRaw = req.body?.lang;
    const lang: 'fr' | 'ar' | 'en' = langRaw === 'ar' || langRaw === 'en' ? langRaw : 'fr';

    const historyRaw = Array.isArray(req.body?.history) ? req.body.history.slice(-8) : [];
    const history: { role: 'user' | 'assistant'; text: string }[] = [];
    for (const h of historyRaw) {
      if (h && (h.role === 'user' || h.role === 'assistant')) {
        const text = asString(h.text, 500);
        if (text) history.push({ role: h.role, text });
      }
    }

    try {
      const [products, categories, artisans] = await Promise.all([
        db.getProducts(),
        db.getCategories(),
        db.getArtisans(),
      ]);
      const approvedArtisans = new Set(
        artisans.filter((a) => a.status === 'approved').map((a) => a.id)
      );
      const liveProducts = products.filter(
        (p) => p.approved && approvedArtisans.has(p.artisanId) && p.stock > 0
      );
      const productById = new Map(liveProducts.map((p) => [p.id, p]));

      const catalogSummary = liveProducts.map((p) => ({
        id: p.id,
        name: p.name,
        category: p.category,
        price: p.price,
        originalPrice: p.originalPrice,
        stock: p.stock,
        origin: p.origin,
        artisanName: p.artisanName,
        isPromo: p.isPromo,
      }));

      // Only expose the signed-in user's own orders when authenticated
      let customerOrders: {
        orderNumber: string;
        status: string;
        total: number;
        paymentMethod: string;
        createdAt: string;
      }[] = [];
      if (req.auth?.userId) {
        const allOrders = await db.getOrders();
        customerOrders = allOrders
          .filter((o) => o.userId === req.auth!.userId)
          .slice(0, 5)
          .map((o) => ({
            orderNumber: o.orderNumber,
            status: o.status,
            total: o.total,
            paymentMethod: o.paymentMethod,
            createdAt: o.createdAt.slice(0, 10),
          }));
      }

      const result = await runStorefrontAssistant({
        message,
        history,
        lang,
        catalogProducts: catalogSummary,
        categories: categories.map((c) => c.name),
        customerOrders,
      });

      const recommendedProducts = result.recommendedProductIds
        .map((id) => productById.get(id))
        .filter((p): p is Product => Boolean(p))
        .slice(0, 3)
        .map((p) => ({
          id: p.id,
          name: p.name,
          price: p.price,
          originalPrice: p.originalPrice,
          category: p.category,
          artisanName: p.artisanName,
          image: p.images[0] || '/src/assets/images/product_blue_vase_1796151328222.jpg',
        }));

      res.json({
        reply: result.reply,
        recommendedProducts,
      });
    } catch (err) {
      if (err instanceof AiServiceError) {
        res.status(err.statusCode).json({ error: err.message });
        return;
      }
      res.status(502).json({ error: 'Erreur lors de la consultation de l’assistant IA.' });
    }
  });

  app.post(
    '/api/ai/seller/generate-listing',
    aiLimiter,
    requireAuth,
    requireRole('seller', 'admin'),
    async (req: AuthenticatedRequest, res) => {
      res.setHeader('Cache-Control', 'no-store');
      const resolved = await resolveSellerArtisan(req);
      if (!resolved.ok) {
        res.status(resolved.errorStatus).json({ error: resolved.error });
        return;
      }
      if (req.auth!.role === 'seller' && resolved.artisan.status !== 'approved') {
        res.status(403).json({
          error: 'Votre boutique doit être approuvée pour utiliser l’assistant vendeur.',
        });
        return;
      }

      const draftPrompt = asString(req.body?.draftPrompt, 600);
      const category = asOptionalString(req.body?.category, 80) || 'Artisanat tunisien';
      if (!draftPrompt || draftPrompt.length < 4) {
        res.status(400).json({
          error: 'Décrivez brièvement votre création (4 caractères minimum).',
        });
        return;
      }

      try {
        const listing = await generateSellerListing({
          draftPrompt,
          category,
          shopName: resolved.artisan.shopName,
          city: resolved.artisan.city || 'Tunisie',
        });
        res.json(listing);
      } catch (err) {
        if (err instanceof AiServiceError) {
          res.status(err.statusCode).json({ error: err.message });
          return;
        }
        res.status(502).json({ error: 'Erreur lors de la génération IA de la fiche.' });
      }
    }
  );

  app.post(
    '/api/ai/admin/insights',
    aiLimiter,
    requireAuth,
    requireRole('admin'),
    async (req: AuthenticatedRequest, res) => {
      res.setHeader('Cache-Control', 'no-store');
      const mode = req.body?.mode === 'marketing' ? 'marketing' : 'insights';
      const customPrompt = asOptionalString(req.body?.customPrompt, 400);
      const langRaw = req.body?.lang;
      const lang: 'fr' | 'ar' | 'en' = langRaw === 'ar' || langRaw === 'en' ? langRaw : 'fr';

      try {
        const [users, artisans, products, orders, categories] = await Promise.all([
          db.getUsers(),
          db.getArtisans(),
          db.getProducts(),
          db.getOrders(),
          db.getCategories(),
        ]);

        const realOrdersRevenue = orders
          .filter((o) => o.status !== 'Annulée')
          .reduce((sum, o) => sum + o.total, 0);
        const totalCommission = orders
          .filter((o) => o.status !== 'Annulée')
          .reduce((sum, o) => sum + o.commissionAmount, 0);
        const lowStock = products.filter((p) => p.stock <= 3);

        const insights = await generateAdminBusinessInsights({
          mode,
          customPrompt: customPrompt || undefined,
          lang,
          metricsSnapshot: {
            usersCount: users.length,
            artisansCount: artisans.length,
            pendingArtisans: artisans.filter((a) => a.status === 'pending').length,
            productsCount: products.length,
            lowStockCount: lowStock.length,
            ordersCount: orders.length,
            gmvTotal: Math.round(realOrdersRevenue),
            commissionTotal: Math.round(totalCommission),
            categoriesSummary: categories.map((c) => ({
              name: c.name,
              count: products.filter((p) => p.categorySlug === c.slug).length,
            })),
            lowStockNames: lowStock.slice(0, 6).map((p) => `${p.name} (${p.stock})`),
          },
        });
        res.json(insights);
      } catch (err) {
        if (err instanceof AiServiceError) {
          res.status(err.statusCode).json({ error: err.message });
          return;
        }
        res.status(502).json({ error: 'Erreur lors de l’analyse IA administrateur.' });
      }
    }
  );

  // Explicit 404 for unknown API routes
  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'Endpoint API introuvable.' });
  });

  // Vite dev / production static serving
  const isProd = process.env.NODE_ENV === 'production' && fs.existsSync(path.resolve('dist'));
  if (isProd) {
    app.use(
      '/assets',
      express.static(path.resolve('dist', 'assets'), {
        maxAge: '1y',
        immutable: true,
      })
    );
    app.use(
      '/src/assets',
      express.static(path.resolve('dist', 'src', 'assets'), {
        maxAge: '1y',
        immutable: true,
      })
    );
    app.use(express.static(path.resolve('dist'), { maxAge: '1h' }));
    app.get('*', (_req, res) => {
      res.setHeader('Cache-Control', 'no-cache');
      res.sendFile(path.resolve('dist', 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Artisan.tn server running at http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});

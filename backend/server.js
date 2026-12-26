require('dotenv').config();

const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const cors = require('cors');
const helmet = require('helmet');
const jsonServer = require('json-server');

const NODE_ENV = process.env.NODE_ENV || 'development';
const IS_PROD = NODE_ENV === 'production';
const PORT = Number(process.env.PORT || 3001);
const HOST = process.env.HOST || '0.0.0.0';

const ENV_JWT_SECRET = String(process.env.JWT_SECRET || '').trim();
const JWT_CONFIGURED = ENV_JWT_SECRET.length >= 16;

if (IS_PROD && !JWT_CONFIGURED) {
  console.error(
    '[WARN] JWT_SECRET (minimum 16 characters) must be configured in production. Auth endpoints will return 503 until configured.'
  );
} else if (!IS_PROD && !ENV_JWT_SECRET) {
  console.warn(
    '[WARN] JWT_SECRET not set; using local development secret. Set JWT_SECRET before deploying.'
  );
}

// Persistent storage path (Railway Volume mount via DATA_DIR=/data or auto RAILWAY_VOLUME_MOUNT_PATH; defaults to backend/ locally)
const RESOLVED_DATA_DIR =
  process.env.DATA_DIR || process.env.RAILWAY_VOLUME_MOUNT_PATH || '';
const HAS_PERSISTENT_VOLUME = Boolean(RESOLVED_DATA_DIR);

if (IS_PROD && !HAS_PERSISTENT_VOLUME) {
  console.error(
    '[WARN] DATA_DIR / RAILWAY_VOLUME_MOUNT_PATH is not set in production. Mount a Railway Volume (e.g. /data) and set DATA_DIR=/data so database writes persist across redeploys.'
  );
}

const DATA_DIR = HAS_PERSISTENT_VOLUME
  ? path.resolve(RESOLVED_DATA_DIR)
  : __dirname;

const UPLOADS_DIR = path.join(DATA_DIR, 'uploads');
const PRODUCTS_FILE = path.join(DATA_DIR, 'products.json');
const DB_FILE = path.join(DATA_DIR, 'db.json');

function ensurePersistentFiles() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  }
  for (const filename of ['products.json', 'db.json']) {
    const targetPath = path.join(DATA_DIR, filename);
    const seedPath = path.join(__dirname, filename);
    if (!fs.existsSync(targetPath) && fs.existsSync(seedPath)) {
      fs.copyFileSync(seedPath, targetPath);
    }
  }
}

ensurePersistentFiles();

const server = jsonServer.create();
server.set('trust proxy', 1);

const middlewares = jsonServer.defaults({
  noCors: true,
  logger: !IS_PROD,
});

const catalogRouter = jsonServer.router(PRODUCTS_FILE);
const appRouter = jsonServer.router(DB_FILE);

const mtimes = new Map([
  [PRODUCTS_FILE, fs.statSync(PRODUCTS_FILE).mtimeMs],
  [DB_FILE, fs.statSync(DB_FILE).mtimeMs],
]);

function syncFromDiskIfChanged(filePath, router) {
  try {
    const currentMtime = fs.statSync(filePath).mtimeMs;
    if (currentMtime !== mtimes.get(filePath)) {
      router.db.read();
      mtimes.set(filePath, currentMtime);
    }
  } catch {
    // Ignore transient file read errors while external writes settle
  }
}

function recordWriteMtime(filePath, res) {
  res.on('finish', () => {
    try {
      mtimes.set(filePath, fs.statSync(filePath).mtimeMs);
    } catch {
      // Ignore stat error
    }
  });
}

function updateMtimeNow(filePath) {
  try {
    mtimes.set(filePath, fs.statSync(filePath).mtimeMs);
  } catch {
    // Ignore stat error
  }
}

function normalizeOrigin(origin) {
  return String(origin || '').trim().replace(/\/+$/, '');
}

const allowedOrigins = new Set(
  [
    process.env.USER_URL,
    process.env.ADMIN_URL,
    ...(process.env.CORS_ORIGINS || '').split(','),
  ]
    .map(normalizeOrigin)
    .filter(Boolean)
);

const corsOptions = {
  origin(origin, callback) {
    if (!origin) return callback(null, true);
    const normalized = normalizeOrigin(origin);
    if (allowedOrigins.has(normalized)) {
      return callback(null, true);
    }
    if (!IS_PROD && /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(normalized)) {
      return callback(null, true);
    }
    if (
      process.env.ALLOW_VERCEL_PREVIEWS === 'true' &&
      /^https:\/\/[a-z0-9-]+(?:-[a-z0-9-]+)*\.vercel\.app$/i.test(normalized)
    ) {
      return callback(null, true);
    }
    const err = new Error(`CORS policy blocked origin: ${normalized}`);
    err.status = 403;
    return callback(err);
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
};

function getJwtSecret() {
  if (JWT_CONFIGURED) return ENV_JWT_SECRET;
  if (IS_PROD) {
    const err = new Error(
      'JWT_SECRET (minimum 16 characters) must be configured in production.'
    );
    err.status = 503;
    throw err;
  }
  return 'sneakerx-local-dev-jwt-secret-change-me';
}

function base64UrlEncode(input) {
  return Buffer.from(input)
    .toString('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
}

function base64UrlDecode(str) {
  const padded = String(str).replace(/-/g, '+').replace(/_/g, '/');
  const padLen = (4 - (padded.length % 4)) % 4;
  return Buffer.from(padded + '='.repeat(padLen), 'base64').toString('utf8');
}

function signToken(payload, expiresInSeconds = 60 * 60 * 24 * 7) {
  const secret = getJwtSecret();
  const header = base64UrlEncode(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const now = Math.floor(Date.now() / 1000);
  const body = base64UrlEncode(
    JSON.stringify({
      ...payload,
      iat: now,
      exp: now + expiresInSeconds,
    })
  );
  const signature = crypto
    .createHmac('sha256', secret)
    .update(`${header}.${body}`)
    .digest('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
  return `${header}.${body}.${signature}`;
}

function verifyToken(token) {
  if (!token || typeof token !== 'string') return null;
  if (IS_PROD && !JWT_CONFIGURED) return null;
  const secret = JWT_CONFIGURED
    ? ENV_JWT_SECRET
    : 'sneakerx-local-dev-jwt-secret-change-me';

  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const [header, body, signature] = parts;
  const expected = crypto
    .createHmac('sha256', secret)
    .update(`${header}.${body}`)
    .digest('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');

  const sigBuf = Buffer.from(signature);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }

  try {
    const decoded = JSON.parse(base64UrlDecode(body));
    if (!decoded || typeof decoded !== 'object') return null;
    if (decoded.exp && decoded.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }
    return decoded;
  } catch {
    return null;
  }
}

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(String(password), salt, 64).toString('hex');
  return `scrypt$${salt}$${hash}`;
}

function verifyPassword(plainPassword, storedPassword) {
  if (!storedPassword || typeof plainPassword !== 'string') return false;
  if (String(storedPassword).startsWith('scrypt$')) {
    const parts = String(storedPassword).split('$');
    if (parts.length !== 3) return false;
    const [, salt, storedHex] = parts;
    const derived = crypto.scryptSync(plainPassword, salt, 64);
    const storedBuf = Buffer.from(storedHex, 'hex');
    if (derived.length !== storedBuf.length) return false;
    return crypto.timingSafeEqual(derived, storedBuf);
  }
  const candidateDigest = crypto.createHash('sha256').update(plainPassword).digest();
  const storedDigest = crypto.createHash('sha256').update(String(storedPassword)).digest();
  return crypto.timingSafeEqual(candidateDigest, storedDigest);
}

function sanitizeAccount(record) {
  if (!record || typeof record !== 'object') return record;
  const { password, passwordHash, ...safe } = record;
  return safe;
}

function sanitizePublicSettings(settings) {
  if (!settings || typeof settings !== 'object') return settings;
  const { adminEmail, adminName, adminRole, ...safe } = settings;
  return safe;
}

function makeAvatar(name) {
  const initials =
    String(name || 'SX')
      .trim()
      .split(/\s+/)
      .map((p) => p[0])
      .join('')
      .slice(0, 2)
      .toUpperCase() || 'SX';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><rect width="96" height="96" rx="48" fill="#541C2A"/><text x="48" y="57" text-anchor="middle" font-family="Arial,sans-serif" font-weight="800" font-size="32" fill="#F3EBDD">${initials}</text></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

function getRequestOrigin(req) {
  const forwardedProto = String(req.headers['x-forwarded-proto'] || '')
    .split(',')[0]
    .trim();
  const protocol = forwardedProto || req.protocol || 'https';
  const host = req.get('host');
  return `${protocol}://${host}`;
}

function attachAuth(req, _res, next) {
  const header = req.headers.authorization || '';
  if (header.startsWith('Bearer ')) {
    const token = header.slice(7).trim();
    req.auth = verifyToken(token);
  } else {
    req.auth = null;
  }
  next();
}

function requireAdmin(req, res, next) {
  if (IS_PROD && !JWT_CONFIGURED) {
    return res.status(503).json({
      error: 'JWT_SECRET is not configured on the server.',
    });
  }
  if (!req.auth) {
    return res.status(401).json({ error: 'Authentication required.' });
  }
  if (req.auth.role !== 'admin') {
    return res.status(403).json({ error: 'Administrator privileges required.' });
  }
  return next();
}

function isCatalogRoute(reqPath) {
  return (
    reqPath === '/products' ||
    reqPath.startsWith('/products/') ||
    reqPath === '/categories' ||
    reqPath.startsWith('/categories/')
  );
}

server.use(
  helmet({
    crossOriginResourcePolicy: false,
    contentSecurityPolicy: false,
  })
);
server.use(cors(corsOptions));
server.options('*', cors(corsOptions));
server.use(middlewares);
server.use(jsonServer.bodyParser);
server.use(attachAuth);

server.get('/', (_req, res) => {
  res.json({
    service: 'sneakerx-backend',
    status: 'ok',
    health: '/health',
    endpoints: ['/products', '/categories', '/auth/login', '/auth/register', '/orders', '/settings'],
  });
});

// Health endpoint for Railway health checks and uptime monitors
server.get('/health', (_req, res) => {
  syncFromDiskIfChanged(PRODUCTS_FILE, catalogRouter);
  syncFromDiskIfChanged(DB_FILE, appRouter);
  const products = catalogRouter.db.get('products').value() || [];
  res.json({
    ok: true,
    status: 'ok',
    service: 'sneakerx-backend',
    environment: NODE_ENV,
    jwtConfigured: JWT_CONFIGURED,
    persistentVolumeMounted: HAS_PERSISTENT_VOLUME,
    storageMode: HAS_PERSISTENT_VOLUME ? 'persistent-volume' : 'local-json',
    uptimeSeconds: Math.round(process.uptime()),
    productsCount: products.length,
    timestamp: new Date().toISOString(),
  });
});

// Storefront user registration
server.post('/auth/register', (req, res, next) => {
  try {
    getJwtSecret();
    syncFromDiskIfChanged(DB_FILE, appRouter);
    const { name, email, password } = req.body || {};
    const normalizedEmail = String(email || '').trim().toLowerCase();

    if (!normalizedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      return res.status(400).json({ error: 'Please provide a valid email address.' });
    }
    if (!password || String(password).length < 6) {
      return res
        .status(400)
        .json({ error: 'Password must be at least 6 characters long.' });
    }

    const users = appRouter.db.get('users');
    const existing = users
      .find((u) => String(u.email || '').trim().toLowerCase() === normalizedEmail)
      .value();

    if (existing) {
      return res.status(409).json({ error: 'An account with this email already exists.' });
    }

    const resolvedName =
      String(name || '').trim() ||
      normalizedEmail
        .split('@')[0]
        .split(/[._-]/)
        .filter(Boolean)
        .map((p) => p.charAt(0).toUpperCase() + p.slice(1))
        .join(' ') ||
      'SNEAKERX Member';

    const joinedAt = new Date().toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });

    const newUser = {
      id: `member-${Date.now()}`,
      name: resolvedName,
      email: normalizedEmail,
      password: hashPassword(String(password)),
      phone: '',
      city: '',
      avatar: makeAvatar(resolvedName),
      joinedAt,
      totalOrders: 0,
      totalSpent: 0,
      status: 'active',
      preferredSize: 8,
      addresses: [],
    };

    const token = signToken(
      { sub: newUser.id, role: 'user', email: newUser.email },
      60 * 60 * 24 * 7
    );

    users.push(newUser).write();
    updateMtimeNow(DB_FILE);

    return res.status(201).json({
      token,
      user: sanitizeAccount(newUser),
    });
  } catch (err) {
    return next(err);
  }
});

// Storefront user login
server.post('/auth/login', (req, res, next) => {
  try {
    getJwtSecret();
    syncFromDiskIfChanged(DB_FILE, appRouter);
    const { email, password } = req.body || {};
    const normalizedEmail = String(email || '').trim().toLowerCase();

    if (!normalizedEmail || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    const user = appRouter.db
      .get('users')
      .find((u) => String(u.email || '').trim().toLowerCase() === normalizedEmail)
      .value();

    if (!user || !verifyPassword(String(password), user.password || user.passwordHash)) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    if (user.status === 'blocked') {
      return res
        .status(403)
        .json({ error: 'Your account is currently suspended. Contact concierge support.' });
    }

    const token = signToken(
      { sub: user.id, role: 'user', email: user.email },
      60 * 60 * 24 * 7
    );
    return res.json({
      token,
      user: sanitizeAccount(user),
    });
  } catch (err) {
    return next(err);
  }
});

// Admin vault console login
server.post('/auth/admin/login', (req, res, next) => {
  try {
    getJwtSecret();
    syncFromDiskIfChanged(DB_FILE, appRouter);
    const { email, password } = req.body || {};
    const normalizedEmail = String(email || '').trim().toLowerCase();

    if (!normalizedEmail || !password) {
      return res
        .status(400)
        .json({ error: 'Administrator email and password are required.' });
    }

    const adminsChain = appRouter.db.get('admins');
    const matched = adminsChain
      .find((a) => String(a.email || '').trim().toLowerCase() === normalizedEmail)
      .value();

    if (!matched) {
      return res.status(401).json({ error: 'Invalid administrator credentials.' });
    }
    if (matched.status === 'blocked') {
      return res.status(403).json({ error: 'Administrator account is blocked.' });
    }
    if (!verifyPassword(String(password), matched.password || matched.passwordHash)) {
      return res.status(401).json({ error: 'Invalid administrator credentials.' });
    }

    const updated = adminsChain
      .find({ id: matched.id })
      .assign({ lastLogin: new Date().toISOString() })
      .write();
    updateMtimeNow(DB_FILE);

    const token = signToken(
      { sub: matched.id, role: 'admin', email: matched.email },
      60 * 60 * 12
    );
    return res.json({
      token,
      admin: sanitizeAccount(updated || matched),
    });
  } catch (err) {
    return next(err);
  }
});

// Verify active session profile
server.get('/auth/me', (req, res) => {
  if (!req.auth) {
    return res.status(401).json({ error: 'Not authenticated.' });
  }
  syncFromDiskIfChanged(DB_FILE, appRouter);

  if (req.auth.role === 'admin') {
    const admin = appRouter.db.get('admins').find({ id: req.auth.sub }).value();
    if (!admin || admin.status === 'blocked') {
      return res.status(401).json({ error: 'Session no longer valid.' });
    }
    return res.json({ role: 'admin', admin: sanitizeAccount(admin) });
  }

  const user = appRouter.db.get('users').find({ id: req.auth.sub }).value();
  if (!user || user.status === 'blocked') {
    return res.status(401).json({ error: 'Session no longer valid.' });
  }
  return res.json({ role: 'user', user: sanitizeAccount(user) });
});

// Serve uploaded images saved on persistent disk (DATA_DIR/uploads)
const MIME_BY_EXT = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
};

server.get('/uploads/:filename', (req, res) => {
  const safeFilename = String(req.params.filename || '').trim();
  if (!/^[A-Za-z0-9._-]+$/.test(safeFilename)) {
    return res.status(400).json({ error: 'Invalid filename.' });
  }
  const filePath = path.join(UPLOADS_DIR, safeFilename);
  if (!fs.existsSync(filePath)) {
    return res.status(404).json({ error: 'Image not found.' });
  }
  const ext = path.extname(safeFilename).toLowerCase();
  res.setHeader('Content-Type', MIME_BY_EXT[ext] || 'application/octet-stream');
  res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
  return res.sendFile(filePath);
});

// Admin image upload (Cloudinary CDN when configured, otherwise saved persistently on DATA_DIR/uploads)
server.post('/upload', requireAdmin, async (req, res, next) => {
  try {
    const { dataUrl, filename = 'sneaker.png' } = req.body || {};
    if (!dataUrl || typeof dataUrl !== 'string') {
      return res.status(400).json({ error: 'Image payload (dataUrl) is required.' });
    }

    const match = /^data:image\/(png|jpeg|jpg|webp|gif);base64,([A-Za-z0-9+/=]+)$/i.exec(
      dataUrl.trim()
    );
    if (!match) {
      return res.status(400).json({
        error: 'Only PNG, JPEG, WEBP, or GIF image uploads are supported.',
      });
    }

    const ext = match[1].toLowerCase() === 'jpeg' ? 'jpg' : match[1].toLowerCase();
    const base64Body = match[2];
    const byteLength = Buffer.byteLength(base64Body, 'base64');
    if (byteLength > 2.5 * 1024 * 1024) {
      return res
        .status(413)
        .json({ error: 'Image exceeds maximum 2.5 MB upload limit.' });
    }

    const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
    const apiKey = process.env.CLOUDINARY_API_KEY;
    const apiSecret = process.env.CLOUDINARY_API_SECRET;

    if (cloudName && apiKey && apiSecret) {
      const timestamp = Math.floor(Date.now() / 1000);
      const folder = process.env.CLOUDINARY_FOLDER || 'sneakerx/products';
      const signaturePayload = `folder=${folder}&timestamp=${timestamp}${apiSecret}`;
      const signature = crypto
        .createHash('sha1')
        .update(signaturePayload)
        .digest('hex');

      const form = new URLSearchParams();
      form.append('file', dataUrl.trim());
      form.append('folder', folder);
      form.append('timestamp', String(timestamp));
      form.append('api_key', apiKey);
      form.append('signature', signature);

      const cloudRes = await fetch(
        `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/image/upload`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: form.toString(),
        }
      );

      if (!cloudRes.ok) {
        const cloudErr = await cloudRes.text();
        return res.status(502).json({
          error: `Cloudinary upload failed: ${cloudErr || cloudRes.statusText}`,
        });
      }

      const uploaded = await cloudRes.json();
      return res.status(201).json({
        url: uploaded.secure_url,
        publicId: uploaded.public_id,
        provider: 'cloudinary',
        filename,
      });
    }

    ensurePersistentFiles();
    const baseSlug =
      path
        .basename(String(filename || 'sneaker'), path.extname(String(filename || '')))
        .replace(/[^a-zA-Z0-9_-]/g, '-')
        .replace(/-+/g, '-')
        .slice(0, 40) || 'sneaker';
    const safeName = `${Date.now()}-${crypto.randomBytes(4).toString('hex')}-${baseSlug}.${ext}`;
    const targetFile = path.join(UPLOADS_DIR, safeName);
    fs.writeFileSync(targetFile, Buffer.from(base64Body, 'base64'));

    const origin = getRequestOrigin(req);
    return res.status(201).json({
      url: `${origin}/uploads/${encodeURIComponent(safeName)}`,
      path: `/uploads/${encodeURIComponent(safeName)}`,
      provider: 'persistent-disk',
      filename: safeName,
    });
  } catch (err) {
    return next(err);
  }
});

// Route-level authorization and validation guards
server.use((req, res, next) => {
  const reqPath = req.path;

  if (reqPath === '/admins' || reqPath.startsWith('/admins/')) {
    return requireAdmin(req, res, next);
  }

  if (reqPath === '/settings' || reqPath.startsWith('/settings/')) {
    if (req.method !== 'GET') {
      return requireAdmin(req, res, next);
    }
    return next();
  }

  if (reqPath === '/users' || reqPath.startsWith('/users/')) {
    if (reqPath === '/users' && (req.method === 'GET' || req.method === 'POST')) {
      return requireAdmin(req, res, next);
    }
    const targetId = reqPath.replace(/^\/users\//, '').split('/')[0];
    if (!req.auth) {
      return res.status(401).json({ error: 'Authentication required.' });
    }
    if (req.auth.role !== 'admin') {
      if (req.method === 'DELETE' || req.auth.sub !== targetId) {
        return res.status(403).json({ error: 'Forbidden.' });
      }
      if (req.method === 'PATCH' || req.method === 'PUT') {
        const {
          status,
          role,
          id,
          totalOrders,
          totalSpent,
          joinedAt,
          passwordHash,
          ...allowedUpdates
        } = req.body || {};
        if (allowedUpdates.password) {
          allowedUpdates.password = hashPassword(String(allowedUpdates.password));
        }
        req.body = allowedUpdates;
      }
    } else if (
      (req.method === 'PATCH' || req.method === 'PUT' || req.method === 'POST') &&
      req.body?.password &&
      !String(req.body.password).startsWith('scrypt$')
    ) {
      req.body.password = hashPassword(String(req.body.password));
    }
    return next();
  }

  if (reqPath === '/orders' || reqPath.startsWith('/orders/')) {
    syncFromDiskIfChanged(DB_FILE, appRouter);

    if (req.method === 'POST' && reqPath === '/orders') {
      const payload = req.body || {};
      if (!Array.isArray(payload.items) || payload.items.length === 0) {
        return res.status(400).json({ error: 'Order must contain at least one item.' });
      }
      const total = Number(payload.total);
      if (!Number.isFinite(total) || total < 0) {
        return res.status(400).json({ error: 'Invalid order total.' });
      }

      const resolvedCustomerId =
        req.auth?.role === 'user'
          ? req.auth.sub
          : String(payload.customerId || `guest-${Date.now()}`);

      const newOrder = {
        ...payload,
        id: payload.id || `SX-${Date.now()}`,
        customerId: resolvedCustomerId,
        createdAt: Number(payload.createdAt) || Date.now(),
        status: 'CONFIRMED',
        statusTone: 'primary',
        step: 1,
        total,
      };

      const ordersChain = appRouter.db.get('orders');
      if (ordersChain.find({ id: newOrder.id }).value()) {
        newOrder.id = `SX-${Date.now()}-${Math.floor(Math.random() * 100)}`;
      }
      ordersChain.push(newOrder).write();

      const usersChain = appRouter.db.get('users');
      const matchedUser = usersChain.find({ id: resolvedCustomerId }).value();
      if (matchedUser) {
        usersChain
          .find({ id: resolvedCustomerId })
          .assign({
            totalOrders: Number(matchedUser.totalOrders || 0) + 1,
            totalSpent: Number(matchedUser.totalSpent || 0) + total,
          })
          .write();
      }
      updateMtimeNow(DB_FILE);
      return res.status(201).json(newOrder);
    }

    if (!req.auth) {
      return res.status(401).json({ error: 'Sign in required to access orders.' });
    }
    if (req.auth.role !== 'admin') {
      if (req.method !== 'GET') {
        return res.status(403).json({ error: 'Administrator privileges required.' });
      }
      if (reqPath === '/orders') {
        req.query.customerId = req.auth.sub;
        return next();
      }
      const orderId = reqPath.replace(/^\/orders\//, '').split('/')[0];
      const existingOrder = appRouter.db.get('orders').find({ id: orderId }).value();
      if (!existingOrder || existingOrder.customerId !== req.auth.sub) {
        return res.status(403).json({ error: 'Forbidden.' });
      }
    }
    return next();
  }

  if (reqPath === '/activities' || reqPath.startsWith('/activities/')) {
    if (req.method !== 'POST') {
      return requireAdmin(req, res, next);
    }
    return next();
  }

  if (reqPath === '/coupons' || reqPath.startsWith('/coupons/')) {
    if (req.method !== 'GET') {
      return requireAdmin(req, res, next);
    }
    return next();
  }

  if (reqPath === '/subscribers' || reqPath.startsWith('/subscribers/')) {
    if (req.method === 'POST' && reqPath === '/subscribers') {
      syncFromDiskIfChanged(DB_FILE, appRouter);
      const email = String(req.body?.email || '').trim().toLowerCase();
      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return res.status(400).json({ error: 'Valid email is required.' });
      }
      const existingSub = appRouter.db.get('subscribers').find({ id: email }).value();
      if (existingSub) {
        return res.status(200).json(existingSub);
      }
      req.body = {
        ...req.body,
        id: email,
        email,
        subscribedAt: req.body?.subscribedAt || new Date().toISOString(),
      };
      return next();
    }
    return requireAdmin(req, res, next);
  }

  if (isCatalogRoute(reqPath) && req.method !== 'GET') {
    if (req.method === 'PATCH' && /^\/products\/[^/]+$/.test(reqPath)) {
      const keys = Object.keys(req.body || {});
      const isReviewOnly =
        keys.length > 0 &&
        keys.every((k) => k === 'reviews' || k === 'reviewCount') &&
        Array.isArray(req.body?.reviews);
      if (!isReviewOnly) {
        return requireAdmin(req, res, next);
      }
      return next();
    }
    return requireAdmin(req, res, next);
  }

  return next();
});

appRouter.render = (req, res) => {
  const data = res.locals.data;
  const reqPath = (req.originalUrl || req.path || '').split('?')[0];

  if (
    reqPath === '/users' ||
    reqPath.startsWith('/users/') ||
    reqPath === '/admins' ||
    reqPath.startsWith('/admins/')
  ) {
    const cleaned = Array.isArray(data)
      ? data.map(sanitizeAccount)
      : sanitizeAccount(data);
    return res.jsonp(cleaned);
  }

  if (
    (reqPath === '/settings' || reqPath.startsWith('/settings/')) &&
    req.auth?.role !== 'admin'
  ) {
    return res.jsonp(sanitizePublicSettings(data));
  }

  return res.jsonp(data);
};

server.use((req, res, next) => {
  if (isCatalogRoute(req.path)) {
    syncFromDiskIfChanged(PRODUCTS_FILE, catalogRouter);
    recordWriteMtime(PRODUCTS_FILE, res);
    return catalogRouter(req, res, next);
  }
  syncFromDiskIfChanged(DB_FILE, appRouter);
  recordWriteMtime(DB_FILE, res);
  return appRouter(req, res, next);
});

server.use((err, _req, res, _next) => {
  if (err && err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Malformed JSON request body.' });
  }
  if (err && err.type === 'entity.too.large') {
    return res.status(413).json({ error: 'Request payload exceeds size limit.' });
  }
  const status = err?.status || err?.statusCode || 500;
  const message =
    status >= 500 && IS_PROD
      ? 'Internal server error.'
      : err?.message || 'Unexpected error.';
  return res.status(status).json({ error: message });
});

server.listen(PORT, HOST, () => {
  console.log(`SNEAKERX JSON Server API running at http://${HOST}:${PORT}`);
  console.log(`  Environment : ${NODE_ENV}`);
  console.log(`  Storage Dir : ${DATA_DIR}`);
});

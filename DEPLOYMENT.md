# SNEAKERX Production Deployment Guide

SNEAKERX deploys as **three independent services** inside a single GitHub repository (`https://github.com/sreeragsarathg-maker/sneakerx`) all backed by one shared persistent database:

1. **BACKEND API (`backend/`)** -> **Railway** (Node.js + Express + JSON Server `0.17.4` with Railway Persistent Volume at `/data`)
2. **USER WEBSITE (`user/`)** -> **Vercel Project #1** (Vite SPA)
3. **ADMIN DASHBOARD (`admin/`)** -> **Vercel Project #2** (Vite SPA)

> **Why Backend Deploys on Railway (Not Vercel / Ephemeral Containers):**  
> Railway runs persistent Node.js processes and mounts durable **Railway Volumes**. Without a Persistent Volume (`DATA_DIR=/data`), container redeploys wipe local filesystem writes (`db.json`, `products.json`, and uploaded product images).

---

## 1. Repository & Monorepo Structure

```text
sneakerx/
├── user/                  # Customer Storefront (Vercel Project 1, npm workspace)
│   ├── vercel.json
│   └── .env.example
├── admin/                 # Admin Vault Console (Vercel Project 2, npm workspace)
│   ├── vercel.json
│   └── .env.example
├── backend/               # Express + JSON Server API (Railway Service)
│   ├── server.js          # 0.0.0.0:PORT, DATA_DIR/RAILWAY_VOLUME_MOUNT_PATH, JWT auth, /health, /upload
│   ├── railway.json       # Build/start/healthcheck config for Railway
│   ├── package.json       # Standalone backend dependencies (json-server, cors, dotenv, helmet)
│   ├── db.json            # Seed users, admins, orders, cart, wishlist, coupons, settings
│   ├── products.json      # Seed product catalog & categories
│   └── .env.example
├── package.json           # Root npm workspaces: ["user", "admin"]
└── package-lock.json
```

---

## 2. Step A — Deploy Backend (`backend/`) on Railway

Deploy the Railway backend **first** so you have its public HTTPS URL for `VITE_API_URL`.

### Railway Service Settings
1. Push your latest `main` branch to GitHub.
2. In **Railway Dashboard**, create a **New Project → Deploy from GitHub Repo** (`sreeragsarathg-maker/sneakerx`).
3. Open **Service → Settings → Source**:
   - Set **Root Directory** to `backend` (Railway automatically reads [backend/railway.json](backend/railway.json)).
4. **Build & Deploy Settings** (preconfigured via `backend/railway.json`):
   - **Build Command**: `npm install`
   - **Start Command**: `npm start` (`node server.js` listening on `0.0.0.0` and `process.env.PORT`)
   - **Healthcheck Path**: `/health`

### Configure Railway Persistent Volume
1. In the Railway service view, add a **Volume** (or right-click canvas → **Add Volume** attached to your backend service).
2. Set **Mount Path** to `/data`.
3. In **Variables**, set `DATA_DIR=/data` *(as a failsafe, `backend/server.js` also falls back to Railway's built-in `RAILWAY_VOLUME_MOUNT_PATH` env var if `DATA_DIR` is omitted)*.
4. On first boot against an empty `/data` volume, `backend/server.js` automatically creates `/data/uploads/` and copies seed `products.json` and `db.json` into `/data/` without overwriting existing records on later redeploys.
   - Catalog CRUD (`POST`, `PATCH`, `PUT`, `DELETE /products` & `/categories`) writes directly to `/data/products.json`.
   - Store state (`users`, `admins`, `orders`, `cart`, `wishlist`, `coupons`, `activities`, `subscribers`, `settings`) writes directly to `/data/db.json`.
   - Product image uploads (`POST /upload`) save permanently to `/data/uploads/<filename>` and serve at `https://<your-railway-domain>/uploads/<filename>` (or Cloudinary CDN if `CLOUDINARY_*` env vars are provided).

### Backend Environment Variables (Railway)
Add these under **Service → Variables**:

| Variable | Example / Value | Purpose |
|---|---|---|
| `NODE_ENV` | `production` | Enables production CORS and fail-closed auth checks |
| `PORT` | `3001` *(optional; Railway sets `PORT` automatically)* | HTTP listen port (`server.listen(PORT, '0.0.0.0')`) |
| `DATA_DIR` | `/data` | Persistent Railway Volume mount path |
| `JWT_SECRET` | Output of `openssl rand -hex 32` | Required (`>= 16` chars); signs User and Admin JWT tokens |
| `CORS_ORIGINS` | `https://sneakerx-user.vercel.app,https://sneakerx-admin.vercel.app` | Comma-separated allowed Vercel origins (update after Vercel deploys) |
| `ALLOW_VERCEL_PREVIEWS` | `false` | Optional `true` to allow `*.vercel.app` preview branches |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Optional | Optional external CDN storage for `POST /upload` |

5. Generate a public Railway domain (**Settings → Networking → Generate Domain**) and open `https://<your-railway-domain>/health`. Confirm JSON returns `"ok": true`, `"persistentVolumeMounted": true`, `"storageMode": "persistent-volume"`, `"jwtConfigured": true`, and `"productsCount": 100`.

---

## 3. Step B — Deploy User Website (`user/`) on Vercel

Create **Vercel Project #1** for the customer storefront:

1. In **Vercel Dashboard**, click **Add New → Project** and import `sreeragsarathg-maker/sneakerx`.
2. Configure **Project Settings**:
   - **Root Directory**: `user`
   - **Framework Preset**: `Vite`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
3. Add **Environment Variable**:
   - `VITE_API_URL` = `https://<your-railway-domain>` *(no trailing slash)*
4. Deploy. [user/vercel.json](user/vercel.json) enables SPA fallback routing (`/(.*) -> /index.html`) so refreshing `/shop`, `/limited-edition`, `/product/:id`, `/cart`, `/checkout`, `/wishlist`, `/auth`, or `/profile` works cleanly.

---

## 4. Step C — Deploy Admin Dashboard (`admin/`) on Vercel

Create **Vercel Project #2** for the admin console:

1. In **Vercel Dashboard**, click **Add New → Project** and import `sreeragsarathg-maker/sneakerx` a second time.
2. Configure **Project Settings**:
   - **Root Directory**: `admin`
   - **Framework Preset**: `Vite`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
3. Add **Environment Variables**:
   - `VITE_API_URL` = `https://<your-railway-domain>` *(no trailing slash)*
   - `VITE_USER_URL` = `https://<your-vercel-user-domain>` *(no trailing slash)*
4. Deploy. [admin/vercel.json](admin/vercel.json) adds SPA fallback routing plus `X-Robots-Tag: noindex, nofollow` and `X-Frame-Options: DENY`.

---

## 5. Step D — Connect Both Vercel Domains to Railway CORS

1. Copy both deployed `https://...` URLs from Vercel (with **no trailing slashes**).
2. In **Railway → Backend Service → Variables**, set:
   ```text
   CORS_ORIGINS=https://<your-vercel-user-domain>,https://<your-vercel-admin-domain>
   ```
3. Restart / redeploy the Railway service once so CORS headers authorize both live Vercel domains.

---

## 6. Post-Deployment Verification Checklist

1. **Backend Health**: Visit `https://<your-railway-domain>/health` -> `200 OK`, `"persistentVolumeMounted": true`.
2. **Storefront**: Open User Vercel URL -> browse `/shop`, test search/category filters, inspect `/product/1`, test wishlist/cart, register a user on `/auth`, place an order, and hard-refresh `/shop` & `/profile`.
3. **Admin -> Storefront Live Sync**:
   - Open Admin Vercel URL and sign in (`POST /auth/admin/login`). Rotate default seeded admin/user passwords after initial login if still using sample credentials.
   - Add a new sneaker with an uploaded image (`POST /upload`) -> verify the image loads from `https://<your-railway-domain>/uploads/...` -> redeploy Railway backend service -> verify the product & image still exist on Admin and on the Storefront `/shop`!
   - Edit price / inventory and delete your temporary test product -> confirm changes reflect immediately on the Storefront.

---

## 7. Database Scaling & Future Migration Path (JSON Server -> PostgreSQL)

JSON Server on a Railway Persistent Volume (`1` backend replica) supports single-writer persistence cleanly. When scaling to multiple backend replicas or higher write concurrency:

1. Attach a **Railway PostgreSQL** database plugin (`DATABASE_URL`).
2. Create tables matching existing resource collections (`products`, `categories`, `users`, `admins`, `orders`, `activities`, `cart`, `wishlist`, `coupons`, `subscribers`, `settings`).
3. Put traffic briefly in read-only mode, run an idempotent import script reading `/data/products.json` and `/data/db.json` (`INSERT ... ON CONFLICT (id) DO NOTHING`) while verifying exact counts and order/address JSON columns match, then switch routes in `backend/server.js` from `lowdb` to `pg` queries without altering frontend REST endpoints.

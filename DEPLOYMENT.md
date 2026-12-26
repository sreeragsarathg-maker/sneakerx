# SNEAKERX Production Deployment Guide

SNEAKERX deploys as **three completely independent services** connected to one shared database:

1. **Backend API (`backend/`)** -> **Render** (Persistent Node.js service with Persistent Disk at `/var/data`)
2. **User Storefront (`user/`)** -> **Vercel Project #1** (Vite SPA)
3. **Admin Dashboard (`admin/`)** -> **Vercel Project #2** (Vite SPA)

> **Why Backend Must Deploy on Render (Not Vercel Serverless):**  
> `backend/server.js` runs `json-server@0.17.4` writing directly to `products.json`, `db.json`, and uploaded assets. Vercel Serverless Functions have read-only deployment bundles and stateless containers without durable local disk storage. Hosting `backend/` on **Render** with a Persistent Disk (`DATA_DIR=/var/data`) keeps all catalog updates, orders, users, reviews, and uploaded sneaker photos durable across restarts and deploys.

---

## 1. Monorepo Configuration

- **Root [package.json](package.json)**: Configures npm workspaces exclusively for `["user", "admin"]`.
- **Standalone Backend ([backend/package.json](backend/package.json))**: Declares `"json-server": "^0.17.4"`, `"cors"`, `"dotenv"`, and `"helmet"` inside `backend/package.json` `dependencies` so Render installs them cleanly when Root Directory is `backend`.

---

## 2. Backend Deployment — Render (`backend/`)

Deploy the backend **first** so you have its HTTPS URL for `VITE_API_URL`.

### Render Settings
- **Repository**: `https://github.com/sreeragsarathg-maker/sneakerx`
- **Service Type**: Web Service (`Node`)
- **Root Directory**: `backend`
- **Build Command**: `npm install`
- **Start Command**: `npm start` *(runs `node server.js`, bound to `0.0.0.0` and `process.env.PORT`)*
- **Health Check Path**: `/health`
- **Persistent Disk**:
  - Mount Path: `/var/data`
  - Size: `1 GB`+
  - Env Var: `DATA_DIR=/var/data`
  - *Blueprint*: [backend/render.yaml](backend/render.yaml) is preconfigured with these exact settings.

On first boot with an empty disk at `/var/data`, `backend/server.js` copies the repository seed files (`products.json` and `db.json`) into `/var/data/` automatically without overwriting existing data on subsequent deploys. Uploaded sneaker images via `POST /upload` are written to `/var/data/uploads/` and served at `/uploads/:filename` (or uploaded to Cloudinary CDN when `CLOUDINARY_*` env vars are set).

### Backend Environment Variables (Render)
| Variable | Value / Example | Notes |
|---|---|---|
| `NODE_ENV` | `production` | Enables production CORS and security guards |
| `JWT_SECRET` | `openssl rand -hex 32` | Required (`>=16` chars); signs user & admin JWTs |
| `DATA_DIR` | `/var/data` | Matches Render Persistent Disk mount path |
| `USER_URL` | `https://sneakerx-gray.vercel.app` | User Vercel origin allowed by CORS |
| `ADMIN_URL` | `https://your-sneakerx-admin.vercel.app` | Admin Vercel origin allowed by CORS |
| `CORS_ORIGINS` | Optional CSV | Extra custom domains |
| `ALLOW_VERCEL_PREVIEWS` | `false` | Set `true` only if preview branch URLs need API access |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Optional | Enables Cloudinary CDN for admin uploads |

Verify backend deployment by opening `https://<your-render-service>.onrender.com/health` (`ok: true`, `productsCount: 100`, `storageMode: "persistent-volume"`).

---

## 3. User Frontend Deployment — Vercel Project #1 (`user/`)

Reconfigure your existing `sneakerx` project on Vercel (or create it):

- **Root Directory**: `user`
- **Framework Preset**: `Vite`
- **Build Command**: `npm run build`
- **Output Directory**: `dist`
- **Config File**: [user/vercel.json](user/vercel.json) (SPA fallback rewrite `/(.*) -> /index.html` + cache/security headers)
- **Environment Variable**:
  - `VITE_API_URL` = `https://<your-render-service>.onrender.com` *(no trailing slash)*

---

## 4. Admin Frontend Deployment — Vercel Project #2 (`admin/`)

Create a **separate** Vercel project (e.g. `sneakerx-admin`) connected to the same repository:

- **Root Directory**: `admin`
- **Framework Preset**: `Vite`
- **Build Command**: `npm run build`
- **Output Directory**: `dist`
- **Config File**: [admin/vercel.json](admin/vercel.json) (SPA fallback rewrite + `X-Robots-Tag: noindex, nofollow` + `X-Frame-Options: DENY`)
- **Environment Variables**:
  - `VITE_API_URL` = `https://<your-render-service>.onrender.com` *(no trailing slash)*
  - `VITE_USER_URL` = `https://sneakerx-gray.vercel.app` *(no trailing slash)*

---

## 5. Wire CORS Origins

Once both Vercel projects finish deploying:
1. Update `USER_URL` and `ADMIN_URL` in Render's Environment tab to match your exact two Vercel URLs.
2. Trigger a Render manual deploy/restart so CORS accepts both live Vercel origins immediately.

---

## 6. Safest Zero-Data-Loss Migration Path (If Scaling Beyond Single-Disk JSON Server)

`json-server` on a Render Persistent Disk works reliably for single-instance hosting, **but** a Starter disk supports one running web instance (`single-writer` lock). If you later scale to horizontal multi-instance autoscaling or high concurrent order volume:

1. **Provision Managed PostgreSQL** (Render PostgreSQL / Neon / Supabase).
2. **Create Relational Schema** matching existing keys: `products` (`id`, `stockBySize` JSONB, `images` JSONB, `reviews` JSONB, `limitedEdition`), `categories`, `users` (preserving existing `scrypt` / legacy password verification until next user password update), `admins`, `orders`, `coupons`, `activities`, `subscribers`, `settings`.
3. **Run One-Time Export/Import Script**: Put the old backend in maintenance read-only mode, read `/var/data/products.json` and `/var/data/db.json`, and run an idempotent `INSERT ... ON CONFLICT (id) DO NOTHING` script into Postgres, verifying exact row counts (`products`, `users`, `orders`) match before switching `server.js` DB queries from `lowdb` to `pg` while preserving identical REST route paths (`/products`, `/orders`, `/auth/*`, etc.) so neither frontend needs changes.

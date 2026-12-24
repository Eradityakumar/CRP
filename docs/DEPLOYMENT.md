# Production Deployment & HTTPS Configuration Guide

## Recommended Architecture
- **Frontend:** Static React/Vite bundle hosted on **Vercel**, **Netlify**, or **Cloudflare Pages** (or Nginx behind reverse proxy).
- **Backend:** Node.js Express service on **Render**, **Railway**, **Fly.io**, or a dedicated Ubuntu VPS with PM2/Docker.
- **Database:** Managed **PostgreSQL 16+** (AWS RDS, Supabase, Neon, or Render Managed Postgres) with SSL enforced (`?sslmode=require`).
- **Media Storage:** **Cloudinary** (`STORAGE_PROVIDER=cloudinary`) or **S3-compatible bucket** (`STORAGE_PROVIDER=s3`) so uploads persist across stateless container restarts.

---

## Step 1: Provision PostgreSQL & Run Migrations
```bash
export DATABASE_URL="postgresql://<user>:<password>@<host>:5432/crpf_prod?sslmode=require"
cd backend
npm ci
npx prisma generate
npx prisma migrate deploy
ADMIN_INITIAL_EMAIL="director@crpf.cit.edu.in" ADMIN_INITIAL_PASSWORD="<strong-unique-password>" npm run seed:prod
```

## Step 2: Configure Backend Environment Variables
Set the following securely in your hosting provider's secret manager:
- `NODE_ENV=production`
- `PORT=5001`
- `DATABASE_URL=...`
- `SESSION_SECRET=<64-char random hex generated via openssl rand -hex 32>`
- `TRUST_PROXY=true` (required behind Render/Cloudflare/Nginx so secure cookies work)
- `CORS_ORIGIN=https://crpf.cit.edu.in,https://www.crpf.cit.edu.in`
- `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, `EMAIL_FROM`, `ADMIN_NOTIFICATION_EMAIL`
- `STORAGE_PROVIDER=s3` (or `cloudinary`) + provider credentials

Build and start:
```bash
npm run build
npm start
```

## Step 3: Build & Deploy Frontend
Set `VITE_API_URL=https://api.crpf.cit.edu.in/api` and `VITE_SITE_URL=https://crpf.cit.edu.in`, then:
```bash
cd frontend
npm ci
npm run build
```
Deploy `frontend/dist/` with SPA fallback routing (`/* -> /index.html`). Prerendered route entrypoints and `sitemap.xml` / `robots.txt` are generated automatically in `dist/`.

## Step 4: Domain & HTTPS Configuration
1. Point `crpf.cit.edu.in` (A/ALIAS/CNAME) to the frontend host and `api.crpf.cit.edu.in` to the backend reverse proxy.
2. Enable automatic TLS 1.3 certificates (Let's Encrypt via Certbot/Nginx or managed edge SSL).
3. Enforce HTTP -> HTTPS 301 redirects and HSTS (`Strict-Transport-Security`) headers.
4. If serving behind Nginx, proxy `/api` to `http://127.0.0.1:5001` with `X-Forwarded-Proto $scheme` and `client_max_body_size 12m;`.

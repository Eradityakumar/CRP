# Cambrian Research Park Foundation (CRPF) — Institutional Platform

A modern, full-stack institutional web platform and Content Management System (CMS) built for **Cambrian Research Park Foundation (CRPF)**, an initiative associated with **Cambridge Institute of Technology**, Bangalore.

## Architecture & Technology Stack

- **Frontend (`frontend/`):** React 18, TypeScript, Vite, Tailwind CSS, Framer Motion, Lucide React, React Router v7, TanStack Query v5, React Hook Form + Zod, Recharts.
- **Backend (`backend/`):** Node.js, Express.js, TypeScript, Prisma ORM v6, PostgreSQL, HTTP-only session cookies (`express-session` + `connect-pg-simple`), CSRF token protection, `bcrypt`, Helmet, CORS, rate limiting, Zod validation, Multer v2 (magic-byte verified uploads), Nodemailer, pluggable Local / Cloudinary / S3 storage, Winston logger.

## Project Structure

```text
crpf-website/
  frontend/
    src/
      components/   # Shared editorial UI, Navbar, Footer, SeoHead, Skeletons
      pages/        # Public institutional pages & detail views
      admin/        # Protected /admin CMS & Application Review portal
      context/      # Session AuthContext
      services/     # API client with CSRF handling
      types/        # Shared TypeScript interfaces
    public/         # Optimized WebP photography, favicon, robots.txt
    scripts/        # Post-build sitemap.xml & route SEO prerendering
  backend/
    src/
      config/       # Env validation, Winston logger, Prisma client
      controllers/  # Auth, Public, Admin CMS, Admin Applications, Media
      middleware/   # Auth, RBAC, CSRF, Rate Limits, Uploads, Error handling
      routes/       # Modular REST route definitions
      services/     # Email (Nodemailer), Storage (Local/Cloudinary/S3), AuditLog
      validators/   # Zod request schemas
    prisma/         # schema.prisma, migrations, seed.ts, seed.prod.ts
    tests/          # Vitest + Supertest integration test suite
  docs/             # API, Admin Guide, Deployment, Backup/Restore, Testing Report
```

## Quick Local Setup

### 1. Prerequisites
- Node.js 20+ (tested on Node 24)
- PostgreSQL 15+ (running locally on port `5432`)

### 2. Configure Environment Variables
```bash
cp .env.example backend/.env
cp .env.example frontend/.env
```
Review `backend/.env` and ensure `DATABASE_URL`, `SESSION_SECRET`, and `CORS_ORIGIN` match your local setup. Never commit `.env` files.

### 3. Install Dependencies & Initialize PostgreSQL
```bash
createdb crpf_db
createdb crpf_test_db

cd backend
npm install
npx prisma generate
npx prisma migrate dev
npm run seed
```

```bash
cd ../frontend
npm install
```

### 4. Start Development Servers
In two terminals:
```bash
# Terminal 1 — Backend API (http://localhost:5001)
cd backend && npm run dev

# Terminal 2 — Frontend Vite App (http://localhost:5173)
cd frontend && npm run dev
```

### 5. Clean Production Seed (No Demonstration Records)
To initialize only roles, verified institutional settings, and the 6 verticals without sample/placeholder profiles or outcomes:
```bash
cd backend
ADMIN_INITIAL_EMAIL="director@crpf.cit.edu.in" ADMIN_INITIAL_PASSWORD="<strong-password>" npm run seed:prod
```

## Testing & Verification
```bash
# Backend integration tests (runs against PostgreSQL test DB)
cd backend && npm test

# Frontend unit/component tests
cd frontend && npm test

# TypeScript & production builds
cd backend && npm run typecheck && npm run build
cd frontend && npm run typecheck && npm run build
```

## Documentation
- [API Documentation](docs/API.md)
- [Administrator User Guide](docs/ADMIN_GUIDE.md)
- [Production Deployment & HTTPS Guide](docs/DEPLOYMENT.md)
- [Database Backup & Restoration](docs/BACKUP_RESTORE.md)
- [Testing & Quality Report](docs/TESTING_REPORT.md)

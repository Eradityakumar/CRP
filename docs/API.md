# CRPF REST API Documentation

Base URL: `http://localhost:5001/api` (development) or `https://<api-domain>/api` (production).

All responses follow a consistent JSON envelope:
```json
{
  "success": true,
  "data": { ... }
}
```
Errors return:
```json
{
  "success": false,
  "code": "ERROR_CODE",
  "message": "Human-readable explanation"
}
```

---

## 1. Health Check
- `GET /api/health` — Returns service health and runtime environment.

## 2. Authentication & User Management (`/api/auth`)
Uses PostgreSQL-backed HTTP-only session cookies (`crpf_sid`) and `X-CSRF-Token` on state-changing requests.
- `GET /api/auth/csrf-token` — Issues/returns the session CSRF token.
- `POST /api/auth/login` — Authenticates administrator (`email`, `password`). Enforces rate limiting and 5-attempt account lockout.
- `POST /api/auth/logout` — Destroys session and clears cookie (Requires auth + CSRF).
- `GET /api/auth/me` — Returns authenticated user profile, role, and CSRF token.
- `POST /api/auth/change-password` — Updates current user password (`currentPassword`, `newPassword`).
- `GET /api/auth/users` — List staff accounts (`SUPER_ADMIN` only).
- `POST /api/auth/users` — Create staff account (`SUPER_ADMIN` only; no public registration exists).
- `PATCH /api/auth/users/:id` — Update role, active status, or reset password (`SUPER_ADMIN` only).
- `DELETE /api/auth/users/:id` — Remove staff account (`SUPER_ADMIN` only).

## 3. Public Website APIs (`/api/public`)
Strictly returns `PUBLISHED` content and strips confidential IP/internal fields.

### Read Endpoints
- `GET /api/public/settings` — Website settings, hero, about, roadmap, governance, contact info, SEO.
- `GET /api/public/home` — Consolidated homepage data bundle.
- `GET /api/public/verticals` — Published innovation verticals ordered by `displayOrder`.
- `GET /api/public/verticals/:slug` — Vertical detail + related published projects & experts.
- `GET /api/public/people` — People directory (`?category=&department=&expertise=&search=`).
- `GET /api/public/people/:slug` — Individual profile + led projects.
- `GET /api/public/research` — Research portfolio (`?type=&year=&search=`). Excludes confidential fields.
- `GET /api/public/research/:type/:slug` — Individual Patent / Publication / Startup / Project detail.
- `GET /api/public/training` — Published training programmes with computed `isRegistrationOpen`.
- `GET /api/public/training/:slug` — Individual training syllabus and registration status.
- `GET /api/public/partners` — Approved partner directory.
- `GET /api/public/news` & `GET /api/public/news/:slug` — News & announcements.
- `GET /api/public/events` & `GET /api/public/events/:slug` — Upcoming and past events (`?filter=upcoming|past`).
- `GET /api/public/gallery` — Media gallery (`?album=&category=`).

### Public Form Submissions (Rate-Limited + Honeypot + Zod Validated)
- `POST /api/public/training-registrations` — Registers applicant for an approved, open training cohort and returns `referenceNumber` (`CRPF-TRN-...`).
- `POST /api/public/incubation-applications` — `multipart/form-data` with optional `pitchDeck` (PDF/PPT/PPTX stored privately). Returns `CRPF-INC-...`.
- `POST /api/public/collaboration-enquiries` — `multipart/form-data` with optional `supportingDoc`. Returns `CRPF-COL-...`.
- `POST /api/public/contact-enquiries` — Saves general enquiry and returns `CRPF-CNT-...`.

## 4. Media Endpoints (`/api/media`)
- `GET /api/media/public/:filename` — Serves public uploaded images/brochures.
- `GET /api/media/private/:filename` — Requires `SUPER_ADMIN` or `APPLICATION_MANAGER` session; serves confidential pitch decks and RFP documents with `Cache-Control: private, no-store`.

## 5. Admin CMS & Application Review APIs (`/api/admin`)
All endpoints require authenticated session + `X-CSRF-Token` on mutations + backend RBAC role verification:
- `GET /api/admin/dashboard` — Database counts, 6-month trend data, pipeline breakdown, recent audit logs.
- `GET / PUT /api/admin/settings` (`SUPER_ADMIN`, `CONTENT_EDITOR`)
- `GET / POST / DELETE /api/admin/media` (`SUPER_ADMIN`, `CONTENT_EDITOR`)
- CRUD for `/verticals` (+ `/verticals/reorder`), `/people`, `/projects`, `/publications`, `/patents`, `/startups`, `/programmes`, `/partners`, `/news`, `/events`, `/gallery` (`SUPER_ADMIN`, `CONTENT_EDITOR`).
- `GET / PATCH / POST .../respond / GET .../export` for `/applications/training`, `/applications/incubation`, `/applications/collaborations`, `/applications/contacts` (`SUPER_ADMIN`, `APPLICATION_MANAGER`).
- `GET /api/admin/audit-logs` & `POST /api/admin/demo/purge` (`SUPER_ADMIN` only).

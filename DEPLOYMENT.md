# Deployment Guide

## 1. Database (Neon / Supabase / Render PostgreSQL)
- Provisioned a managed PostgreSQL instance and copied the connection string (`DATABASE_URL`).

## 2. Backend API (`api/` on Render)
- **Root Directory:** `api`
- **Build Command:** `npm install && npx prisma generate && npm run build`
- **Start Command:** `npx prisma migrate deploy && node dist/main.js`
- **Environment Variables:**
  - `DATABASE_URL`: Production PostgreSQL connection string
  - `JWT_SECRET`: Strong production signing secret
  - `FRONTEND_URL`: Deployed Vercel frontend URL (used by `app.enableCors()`)

### Issues Resolved During Backend Deployment
1. **Prisma Client Missing on Startup:** Added `npx prisma generate` explicitly to the Render build step because generated Prisma client files are gitignored.
2. **Migration Safety:** Used `npx prisma migrate deploy` in the start command instead of `migrate dev` to apply versioned migrations non-interactively without risking data loss.

## 3. Frontend Client (`client/` on Vercel)
- **Root Directory:** `client`
- **Build Command:** `npm run build`
- **Output Directory:** `dist`
- **Environment Variables:**
  - `VITE_API_URL`: Live Render backend URL

### Issues Resolved During Frontend Deployment
1. **SPA Deep-Link 404s:** Added `vercel.json` rewrite rules redirecting all routes to `/index.html` so React Router handles direct visits to `/books/:id` and `/admin/*`.
2. **CORS Policy Block:** Matched `FRONTEND_URL` on Render to the exact Vercel production domain without a trailing slash.

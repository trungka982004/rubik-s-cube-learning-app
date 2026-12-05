# Production Deployment Guide — CubiLingo

CubiLingo deploys as two decoupled services backed by PostgreSQL 16:
1. **Frontend (`apps/web`)** → **Vercel** (Next.js 15 App Router)
2. **Backend (`apps/api`) + PostgreSQL 16** → **Railway** (NestJS 11 Docker container via `turbo prune`)

---

## 1. Backend + PostgreSQL on Railway (`apps/api`)

### Provision Database & Service
1. Create a new Railway project and add a **PostgreSQL** plugin (Postgres 16).
2. Add a new service connected to your GitHub repository:
   - **Builder**: Dockerfile
   - **Dockerfile Path**: `apps/api/Dockerfile`
   - **Watch Paths**: `apps/api/**`, `packages/shared/**`, `pnpm-lock.yaml`
   - Note: `apps/api/Dockerfile` runs `pnpm dlx turbo@2.5.4 prune @cubilingo/api --docker` from the monorepo root, builds `@cubilingo/shared`, generates Prisma Client, and starts `node dist/main.js` on port `4000`.

### Required Environment Variables (`apps/api`)
```env
NODE_ENV=production
PORT=4000
DATABASE_URL=${{Postgres.DATABASE_URL}}
FRONTEND_URL=https://your-app.vercel.app
JWT_ACCESS_SECRET=<min-32-char-cryptographic-random-secret>
JWT_REFRESH_SECRET=<min-32-char-cryptographic-random-secret>
JWT_ACCESS_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=30d
COOKIE_SECURE=true
THROTTLE_TTL_MS=60000
THROTTLE_LIMIT=120
```

### Migrations & Seeding
Run once after initial deploy (or in a Railway pre-deploy release command):
```bash
pnpm --filter @cubilingo/api prisma:migrate:deploy
pnpm --filter @cubilingo/api db:seed
```
- `GET /health` verifies PostgreSQL connectivity and serves as Railway's healthcheck path.
- Scalar OpenAPI documentation is available at `https://your-api.up.railway.app/api/docs`.

---

## 2. Frontend on Vercel (`apps/web`)

### Project Settings
1. Import the GitHub repository into **Vercel**.
2. Set **Root Directory** to `apps/web` (Vercel automatically detects Turborepo monorepo dependencies including `@cubilingo/shared`).
3. **Build Command**: `cd ../.. && pnpm turbo run build --filter=@cubilingo/web` (or Vercel's default when Root Directory is `apps/web`).
4. **Install Command**: `pnpm install --frozen-lockfile`

### Required Environment Variables (`apps/web`)
```env
NEXT_PUBLIC_API_URL=/api/v1
API_INTERNAL_URL=https://your-api.up.railway.app
```

---

## 3. Auth Cookies & Same-Origin Rewrite Architecture

`apps/api` issues `HttpOnly; SameSite=Lax; Path=/` cookies (`access_token` and `refresh_token`) with `COOKIE_SECURE=true` in production.

To avoid third-party cookie blocking between `*.vercel.app` and `*.up.railway.app`:
- **`apps/web/next.config.ts`** rewrites all browser requests from `/api/v1/:path*` → `${API_INTERNAL_URL}/api/v1/:path*`.
- Because the browser only talks to `https://your-app.vercel.app/api/v1/*`, both cookies remain **strictly first-party / same-origin**.
- Ensure `FRONTEND_URL` on Railway matches the exact public Vercel origin (e.g., `https://cubilingo.vercel.app` or your custom domain) so CORS and cookie policies align.
- If using a custom domain, you may also point `api.yourdomain.com` to Railway and `app.yourdomain.com` to Vercel while keeping the Next.js rewrite active.

---

## 4. Legacy Data Migration (Optional)

If migrating existing users from `backend/rubiks_learn.db` to production PostgreSQL:
```bash
DATABASE_URL="postgresql://..." pnpm db:migrate-legacy -- --dry-run
DATABASE_URL="postgresql://..." pnpm db:migrate-legacy
```
Legacy `$2a$`/`$2b$` bcrypt password hashes remain valid and are transparently upgraded to Argon2 on each user's next successful login.

---

## 5. Production Verification Checklist
- [ ] `GET https://your-api.up.railway.app/health` returns `{ "status": "ok" }`
- [ ] `pnpm --filter @cubilingo/api prisma:migrate:deploy` & `db:seed` succeeded
- [ ] `COOKIE_SECURE=true` and `FRONTEND_URL` set on Railway
- [ ] `API_INTERNAL_URL` set on Vercel and `/api/v1/auth/me` proxies cleanly
- [ ] Register → Onboarding → 3D Lesson Quiz → WCA Timer solve → Profile verified end-to-end

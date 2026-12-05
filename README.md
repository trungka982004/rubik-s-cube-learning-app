# CubiLingo — Rubik's Cube Learning App

A Duolingo-style Rubik's Cube learning platform, WCA speedcubing timer, 3D interactive trainer, and CFOP algorithm gym built on a **Next.js 15 + NestJS 11 + PostgreSQL 16 + Prisma 6** monorepo.

---

## Architecture Overview

```text
rubik-s-cube-learning-app/
├── apps/
│   ├── web/                       # Next.js 15 (App Router, Tailwind CSS v4, Three.js, TanStack Query) — :3000
│   │   ├── e2e/                   # Playwright smoke & live E2E specs
│   │   └── public/images/         # Mascot & chest assets
│   └── api/                       # NestJS 11 REST API + Prisma 6 + Scalar OpenAPI — :4000
│       ├── prisma/
│       │   ├── schema.prisma      # PostgreSQL schema (Users, Curriculum, Solves, Algos, Gamification)
│       │   ├── seeds/             # Idempotent seeders (5 CFOP sections / 125 lessons, 18 algos, badges, shop)
│       │   └── scripts/           # Legacy SQLite -> PostgreSQL user migration script
│       └── src/modules/           # auth, users, curriculum, progress, solves, algorithms, gamification, leaderboard
├── packages/
│   └── shared/                    # @cubilingo/shared — Zod DTOs, cubeSituations, WCA 2x2-5x5 scrambler, Ao5/Ao12, moveParser, formulas
├── infra/
│   └── docker-compose.yml         # PostgreSQL 16 (dev + test profile) & optional Redis 7 (--profile cache)
├── design-system/                 # CubiLingo Duolingo Dark design system specs
├── backend/                       # [Legacy] Express + SQLite API (kept runnable via pnpm legacy:api)
└── rubiks-learn/                  # [Legacy] Expo / React Native Web app (kept runnable via pnpm legacy:web)
```

### Core Features
- **CFOP Learning Map (`/learn`)**: 5 sections, 25 units, 125 lessons (every 5th node is a treasure chest), unit guides, and server-authoritative progress tracking.
- **Interactive 3D Lesson Quiz (`/lesson/[id]`)**: Pure Three.js `CubeEngine` synced with 12 CFOP situations (`@cubilingo/shared`), face highlighters (`U/D/L/R/F/B`), move playback, Web Audio SFX, 5-heart system, and keyboard shortcuts.
- **WCA Speedcubing Timer (`/timer`)**: 2×2–5×5 WCA scrambles, 15s inspection with 8s/12s audio warnings, Spacebar/touch 300ms hold-to-ready, `performance.now()` + `rAF` precision, `+2`/`DNF`, Ao5/Ao12/Mean/PB, and offline-first batch sync.
- **Algorithm Gym (`/practice`)**: 18 F2L/OLL/PLL cases with finger-trick triggers, 3D playback, mastery tracking, and per-algorithm drill timer.
- **WCA Notation Handbook (`/explore`)**: Interactive 6-face notation guide and essential triggers with live 3D demonstrations.
- **Gamification & Analytics**: Weekly Leagues & Gem Shop (`/leaderboard`), Trophy Cabinet (`/achievements`), Recharts Solve Analytics & Coach Insights (`/statistics`), and Profile & Friends (`/profile`).

---

## Prerequisites

- **Node.js** `>= 22.0.0` (verified on `v22.20.0`)
- **pnpm** `>= 10.0.0` (`packageManager: pnpm@10.11.0`)
- **Docker Desktop** (for local PostgreSQL 16)

---

## Quickstart

1. **Install dependencies**:
   ```bash
   pnpm install
   ```

2. **Configure environment variables**:
   - Copy `.env.example` to `apps/api/.env` (and `.env` at root if using Docker Compose overrides).
   - Ensure `DATABASE_URL` matches `infra/docker-compose.yml`:
     ```env
     DATABASE_URL="postgresql://cubilingo:cubilingo_dev_pass@localhost:5432/cubilingo?schema=public"
     ```

3. **Start PostgreSQL 16**:
   ```bash
   pnpm db:up
   ```

4. **Generate Prisma Client, run migrations, and seed the database**:
   ```bash
   pnpm db:generate
   pnpm db:migrate
   pnpm db:seed
   ```

5. **Start both Web and API in development mode**:
   ```bash
   pnpm dev
   ```

### Local URLs
| Service | URL |
| --- | --- |
| **Next.js Web App** | [http://localhost:3000](http://localhost:3000) |
| **NestJS API Base** | [http://localhost:4000/api/v1](http://localhost:4000/api/v1) |
| **API Health Check** | [http://localhost:4000/health](http://localhost:4000/health) |
| **Scalar OpenAPI Docs** | [http://localhost:4000/api/docs](http://localhost:4000/api/docs) |
| **OpenAPI JSON Spec** | [http://localhost:4000/api/docs.json](http://localhost:4000/api/docs.json) |

---

## Workspace Scripts

| Script | Description |
| --- | --- |
| `pnpm dev` | Run `apps/web` (`:3000`) and `apps/api` (`:4000`) concurrently via Turborepo |
| `pnpm build` | Build `@cubilingo/shared`, `@cubilingo/api`, and `@cubilingo/web` |
| `pnpm typecheck` | Run `tsc --noEmit` across all workspace packages |
| `pnpm test` | Run unit tests (`@cubilingo/shared` Vitest + `@cubilingo/api` Jest) |
| `pnpm lint` | Run Biome lint & format check across the monorepo |
| `pnpm format` | Auto-format files with Biome |
| `pnpm e2e` | Run Playwright smoke suite (`apps/web/e2e`) |
| `pnpm db:up` / `pnpm db:down` | Start / stop local Docker Compose PostgreSQL 16 |
| `pnpm db:test:up` | Start isolated PostgreSQL 16 test container (`:5433`) |
| `pnpm db:generate` | Generate Prisma Client in `apps/api` |
| `pnpm db:migrate` | Run `prisma migrate dev` in `apps/api` |
| `pnpm db:seed` | Seed CFOP curriculum, algorithms, achievements, and shop items |
| `pnpm db:migrate-legacy` | Migrate legacy `backend/rubiks_learn.db` users into PostgreSQL (`--dry-run` supported) |

---

## Testing

- **Unit tests** (shared domain math/schemas + NestJS services):
  ```bash
  pnpm test
  ```
- **API E2E tests** (Supertest; set `RUN_DB_E2E=true` with `pnpm db:test:up` for full Postgres flow):
  ```bash
  pnpm --filter @cubilingo/api test:e2e
  ```
- **Web Playwright E2E tests**:
  ```bash
  # Smoke suite (routes & middleware redirects; does not require live API)
  pnpm e2e

  # Full live-backend suite (requires Postgres + seeded API on :4000)
  E2E_LIVE=true pnpm e2e
  ```

---

## Legacy Apps (Coexistence Mode)

The original Express + SQLite backend (`backend/`) and Expo / React Native Web app (`rubiks-learn/`) remain intact during transition and can still be launched independently:

- **Legacy Express API (`:3001`)**: `pnpm legacy:api`
- **Legacy Expo Web (`:8081`)**: `pnpm legacy:web`
- **Legacy User Migration**: To import existing user accounts from `backend/rubiks_learn.db` into PostgreSQL (preserving bcrypt password hashes with transparent Argon2 re-hashing on next login):
  ```bash
  pnpm db:migrate-legacy -- --dry-run
  pnpm db:migrate-legacy
  ```

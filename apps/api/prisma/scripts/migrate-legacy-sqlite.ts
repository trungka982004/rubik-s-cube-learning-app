/**
 * Legacy SQLite (backend/rubiks_learn.db) -> PostgreSQL (Prisma) User Migration Script
 *
 * Uses Node.js built-in `node:sqlite` (Node 22+) in read-only mode (zero native deps).
 * Run with:
 *   pnpm db:migrate-legacy -- --dry-run
 *   pnpm db:migrate-legacy
 */

import { existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { PrismaClient } from '@prisma/client';

interface LegacySqliteUserRow {
  id: string;
  username: string;
  email: string;
  password_hash: string;
  level: number | null;
  total_xp: number | null;
  streak: number | null;
  last_active_date: string | null;
  created_at: string | null;
}

interface SqliteDatabaseSync {
  prepare(sql: string): { all(): unknown[] };
  close(): void;
}

interface NodeSqliteModule {
  DatabaseSync: new (path: string, options?: { readOnly?: boolean }) => SqliteDatabaseSync;
}

const require = createRequire(path.join(process.cwd(), 'package.json'));

function parseArgs(argv: readonly string[]) {
  const dryRun = argv.includes('--dry-run');
  const dbArg = argv.find((arg) => arg.startsWith('--db='));
  const customDbPath = dbArg ? dbArg.slice('--db='.length) : process.env.LEGACY_SQLITE_PATH;

  const fallbackDbPath = path.resolve(process.cwd(), '../../backend/rubiks_learn.db');
  const defaultCandidates = [
    fallbackDbPath,
    path.resolve(process.cwd(), 'backend/rubiks_learn.db'),
  ];

  const resolvedDbPath =
    customDbPath !== undefined
      ? path.resolve(process.cwd(), customDbPath)
      : (defaultCandidates.find((candidate) => existsSync(candidate)) ?? fallbackDbPath);

  return { dryRun, dbPath: resolvedDbPath };
}

function parseOptionalDate(value: string | null): Date | null {
  if (!value) return null;
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function loadLegacyUsers(dbPath: string): LegacySqliteUserRow[] {
  const sqlite = require('node:sqlite') as NodeSqliteModule;
  const db = new sqlite.DatabaseSync(dbPath, { readOnly: true });
  try {
    return db
      .prepare(
        'SELECT id, username, email, password_hash, level, total_xp, streak, last_active_date, created_at FROM users'
      )
      .all() as LegacySqliteUserRow[];
  } finally {
    db.close();
  }
}

async function main() {
  const { dryRun, dbPath } = parseArgs(process.argv.slice(2));

  console.log(`[migrate-legacy-sqlite] Mode: ${dryRun ? 'DRY RUN' : 'LIVE'}`);
  console.log(`[migrate-legacy-sqlite] SQLite source: ${dbPath}`);

  if (!existsSync(dbPath)) {
    throw new Error(`Legacy SQLite database not found at: ${dbPath}`);
  }

  const legacyUsers = loadLegacyUsers(dbPath);
  console.log(`[migrate-legacy-sqlite] Found ${legacyUsers.length} legacy user(s) in SQLite.`);

  if (dryRun) {
    let bcryptCount = 0;
    let argon2Count = 0;
    for (const row of legacyUsers) {
      const hashType = row.password_hash.startsWith('$argon2')
        ? 'argon2'
        : row.password_hash.startsWith('$2')
          ? 'bcrypt (auto-upgrades on login)'
          : 'unknown';
      if (hashType.startsWith('bcrypt')) bcryptCount += 1;
      if (hashType === 'argon2') argon2Count += 1;
      console.log(
        `  - [DRY-RUN] ${row.email.toLowerCase()} (username=${row.username}, xp=${row.total_xp ?? 0}, level=${row.level ?? 1}, streak=${row.streak ?? 0}, hash=${hashType})`
      );
    }
    console.log(
      `[migrate-legacy-sqlite] Dry-run summary: total=${legacyUsers.length}, bcrypt=${bcryptCount}, argon2=${argon2Count}. No PostgreSQL writes performed.`
    );
    return;
  }

  const prisma = new PrismaClient();
  let migrated = 0;
  let updated = 0;
  let skipped = 0;

  try {
    for (const row of legacyUsers) {
      const email = row.email.trim().toLowerCase();
      if (!email || !row.password_hash) {
        console.warn(`  - [SKIP] Invalid legacy row id=${row.id}`);
        skipped += 1;
        continue;
      }

      const baseUsername = row.username.trim() || email.split('@')[0] || 'cuber';
      const totalXp = Math.max(0, row.total_xp ?? 0);
      const level = Math.max(1, row.level ?? 1);
      const streak = Math.max(0, row.streak ?? 0);
      const lastActiveDate = parseOptionalDate(row.last_active_date);
      const createdAt = parseOptionalDate(row.created_at) ?? new Date();

      const existingByEmail = await prisma.user.findUnique({ where: { email } });
      if (existingByEmail) {
        await prisma.user.update({
          where: { email },
          data: {
            totalXp: Math.max(existingByEmail.totalXp, totalXp),
            level: Math.max(existingByEmail.level, level),
            currentStreak: Math.max(existingByEmail.currentStreak, streak),
            longestStreak: Math.max(existingByEmail.longestStreak, streak),
            lastActiveDate: existingByEmail.lastActiveDate ?? lastActiveDate,
          },
        });
        updated += 1;
        continue;
      }

      // Guard against username collisions across legacy accounts
      const usernameTaken = await prisma.user.findUnique({
        where: { username: baseUsername },
        select: { id: true },
      });
      const finalUsername = usernameTaken ? `${baseUsername}_${row.id.slice(0, 6)}` : baseUsername;

      await prisma.user.create({
        data: {
          email,
          username: finalUsername,
          passwordHash: row.password_hash,
          level,
          totalXp,
          currentStreak: streak,
          longestStreak: streak,
          lastActiveDate,
          createdAt,
        },
      });
      migrated += 1;
    }

    console.log(
      `[migrate-legacy-sqlite] Done: created=${migrated}, updated=${updated}, skipped=${skipped}.`
    );
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((err) => {
  console.error('[migrate-legacy-sqlite] Failed:', err);
  process.exit(1);
});

'use client';

import { api } from '@/lib/api';
import { useOfflineSolvesStore } from '@/stores/useOfflineSolvesStore';
import type { GuestProgressSyncDto } from '@cubilingo/shared';

export interface GuestLessonProgressItem {
  lessonId: string;
  completed: boolean;
  score?: number;
  attempts?: number;
  completedAt?: string;
}

const LEGACY_PROGRESS_KEY = 'rubiks_lesson_progress';

export interface GuestSyncSummary {
  lessonsSynced: number;
  solvesSynced: number;
}

/**
 * Reads any guest lesson progress stored in localStorage and any unsynced
 * offline WCA timer solves, then pushes them to the NestJS API upon sign-in.
 */
export async function syncGuestDataToServer(): Promise<GuestSyncSummary> {
  const summary: GuestSyncSummary = { lessonsSynced: 0, solvesSynced: 0 };
  if (typeof window === 'undefined') return summary;

  // 1. Sync guest lesson progress if present
  try {
    const raw = window.localStorage.getItem(LEGACY_PROGRESS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as unknown;
      if (Array.isArray(parsed) && parsed.length > 0) {
        const completedLessons = parsed
          .filter(
            (item): item is GuestLessonProgressItem =>
              typeof item === 'object' &&
              item !== null &&
              typeof (item as GuestLessonProgressItem).lessonId === 'string' &&
              Boolean((item as GuestLessonProgressItem).completed)
          )
          .slice(0, 200)
          .map((item) => ({
            lessonId: item.lessonId,
            completed: true,
            score: typeof item.score === 'number' ? item.score : 100,
            attempts: typeof item.attempts === 'number' && item.attempts >= 1 ? item.attempts : 1,
            completedAt: item.completedAt,
          }));

        if (completedLessons.length > 0) {
          const payload: GuestProgressSyncDto = { completedLessons };
          await api.post('/progress/sync', payload);
          summary.lessonsSynced = completedLessons.length;
          window.localStorage.removeItem(LEGACY_PROGRESS_KEY);
        }
      }
    }
  } catch {
    // Non-fatal: keep local guest progress for a future sync retry
  }

  // 2. Sync offline WCA timer solves in batches
  try {
    const store = useOfflineSolvesStore.getState();
    const unsynced = store.getUnsyncedSolves().slice(0, 200);
    if (unsynced.length > 0) {
      const solves = unsynced.map(({ synced: _synced, ...dto }) => dto);
      await api.post('/solves/batch', { solves });
      store.markSynced(unsynced.map((s) => s.clientId));
      summary.solvesSynced = unsynced.length;
    }
  } catch {
    // Non-fatal: offline solves stay queued for retry
  }

  return summary;
}

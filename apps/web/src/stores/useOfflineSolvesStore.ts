'use client';

import type { CreateSolveDto, SolvePenalty, WCACubeType } from '@cubilingo/shared';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface OfflineSolveItem extends CreateSolveDto {
  clientId: string;
  solvedAt: string;
  synced: boolean;
}

interface OfflineSolvesState {
  solves: OfflineSolveItem[];
  addSolve: (
    solve: Omit<OfflineSolveItem, 'clientId' | 'solvedAt' | 'synced'> & {
      clientId?: string;
      solvedAt?: string;
    }
  ) => OfflineSolveItem;
  updatePenalty: (clientId: string, penalty: SolvePenalty) => void;
  removeSolve: (clientId: string) => void;
  clearByCubeType: (cubeType: WCACubeType) => void;
  markSynced: (clientIds: readonly string[]) => void;
  getUnsyncedSolves: () => OfflineSolveItem[];
  clearAll: () => void;
}

function generateClientId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  // Fallback RFC4122 v4 UUID
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export const useOfflineSolvesStore = create<OfflineSolvesState>()(
  persist(
    (set, get) => ({
      solves: [],

      addSolve: (input) => {
        const item: OfflineSolveItem = {
          ...input,
          clientId: input.clientId ?? generateClientId(),
          solvedAt: input.solvedAt ?? new Date().toISOString(),
          synced: false,
        };
        set((state) => ({
          solves: [item, ...state.solves].slice(0, 500),
        }));
        return item;
      },

      updatePenalty: (clientId, penalty) =>
        set((state) => ({
          solves: state.solves.map((s) =>
            s.clientId === clientId ? { ...s, penalty, synced: false } : s
          ),
        })),

      removeSolve: (clientId) =>
        set((state) => ({
          solves: state.solves.filter((s) => s.clientId !== clientId),
        })),

      clearByCubeType: (cubeType) =>
        set((state) => ({
          solves: state.solves.filter((s) => s.cubeType !== cubeType),
        })),

      markSynced: (clientIds) => {
        const syncedSet = new Set(clientIds);
        set((state) => ({
          solves: state.solves.map((s) => (syncedSet.has(s.clientId) ? { ...s, synced: true } : s)),
        }));
      },

      getUnsyncedSolves: () => get().solves.filter((s) => !s.synced),

      clearAll: () => set({ solves: [] }),
    }),
    {
      name: 'cubilingo-offline-solves',
    }
  )
);

'use client';

import { audioService } from '@/lib/audio';
import type { CubeColorScheme, WCACubeType } from '@cubilingo/shared';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface UIState {
  soundEnabled: boolean;
  soundVolume: number;
  useInspection: boolean;
  inspectionVoiceAlerts: boolean;
  timerHoldDelayMs: number;
  selectedCubeType: WCACubeType;
  activeCubeSkin: CubeColorScheme;
  sidebarOpen: boolean;

  setSoundEnabled: (enabled: boolean) => void;
  setSoundVolume: (volume: number) => void;
  setUseInspection: (enabled: boolean) => void;
  setInspectionVoiceAlerts: (enabled: boolean) => void;
  setTimerHoldDelayMs: (ms: number) => void;
  setSelectedCubeType: (cubeType: WCACubeType) => void;
  setActiveCubeSkin: (skin: CubeColorScheme) => void;
  setSidebarOpen: (open: boolean) => void;
}

export const useUIStore = create<UIState>()(
  persist(
    (set) => ({
      soundEnabled: true,
      soundVolume: 0.8,
      useInspection: true,
      inspectionVoiceAlerts: true,
      timerHoldDelayMs: 300,
      selectedCubeType: '3x3',
      activeCubeSkin: 'standard',
      sidebarOpen: false,

      setSoundEnabled: (soundEnabled) => {
        audioService.configure({ muted: !soundEnabled });
        set({ soundEnabled });
      },
      setSoundVolume: (soundVolume) => {
        const clamped = Math.max(0, Math.min(1, soundVolume));
        audioService.configure({ volume: clamped });
        set({ soundVolume: clamped });
      },
      setUseInspection: (useInspection) => set({ useInspection }),
      setInspectionVoiceAlerts: (inspectionVoiceAlerts) => set({ inspectionVoiceAlerts }),
      setTimerHoldDelayMs: (timerHoldDelayMs) => set({ timerHoldDelayMs }),
      setSelectedCubeType: (selectedCubeType) => set({ selectedCubeType }),
      setActiveCubeSkin: (activeCubeSkin) => set({ activeCubeSkin }),
      setSidebarOpen: (sidebarOpen) => set({ sidebarOpen }),
    }),
    {
      name: 'cubilingo-ui-prefs',
      partialize: (state) => ({
        soundEnabled: state.soundEnabled,
        soundVolume: state.soundVolume,
        useInspection: state.useInspection,
        inspectionVoiceAlerts: state.inspectionVoiceAlerts,
        timerHoldDelayMs: state.timerHoldDelayMs,
        selectedCubeType: state.selectedCubeType,
        activeCubeSkin: state.activeCubeSkin,
      }),
      onRehydrateStorage: () => (state) => {
        if (state) {
          audioService.configure({
            muted: !state.soundEnabled,
            volume: state.soundVolume,
          });
        }
      },
    }
  )
);

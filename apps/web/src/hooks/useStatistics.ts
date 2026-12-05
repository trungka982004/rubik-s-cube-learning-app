'use client';

import { api } from '@/lib/api';
import type { SessionStats, SolveStatsQueryDto, WCACubeType } from '@cubilingo/shared';
import { useQuery } from '@tanstack/react-query';

export type StatsRange = SolveStatsQueryDto['range'];

export const STATISTICS_KEYS = {
  all: ['statistics'] as const,
  solves: (cubeType: WCACubeType, range: StatsRange) =>
    ['statistics', 'solves', cubeType, range] as const,
};

export interface DistributionBucket {
  range: string;
  count: number;
  pct: number;
  color: string;
}

export interface CfopPhaseSplit {
  phase: 'CROSS' | 'F2L' | 'OLL' | 'PLL';
  avgMs: number;
  targetMs: number;
  pct: number;
  onTarget: boolean;
}

export interface CfopSplitsSummary {
  sampleCount: number;
  phases: CfopPhaseSplit[];
}

export interface SpeedMilestone {
  id: string;
  label: string;
  thresholdMs: number;
  achieved: boolean;
}

export interface CoachInsight {
  title: string;
  body: string;
  ctaRoute: string;
}

export interface SolveStatsResponse {
  cubeType: WCACubeType;
  range: StatsRange;
  summary: SessionStats;
  distribution: DistributionBucket[];
  cfopSplits: CfopSplitsSummary | null;
  milestones: SpeedMilestone[];
  coachInsights: CoachInsight[];
}

export function useSolveStatistics(
  cubeType: WCACubeType = '3x3',
  range: StatsRange = '30d',
  enabled = true
) {
  return useQuery<SolveStatsResponse>({
    queryKey: STATISTICS_KEYS.solves(cubeType, range),
    queryFn: () => {
      const params = new URLSearchParams({ cubeType, range });
      return api.get<SolveStatsResponse>(`/solves/stats?${params.toString()}`);
    },
    enabled,
    staleTime: 30_000,
  });
}

'use client';

import type { DistributionBucket } from '@/hooks/useStatistics';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

interface SolveDistributionChartProps {
  data: DistributionBucket[];
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{
    payload: DistributionBucket;
    value: number;
  }>;
  label?: string;
}

function DarkDistributionTooltip({ active, payload, label }: CustomTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  const entry = payload[0];
  if (!entry) return null;

  return (
    <div className="rounded-2xl border-2 border-duo-card-light-border bg-duo-card px-3.5 py-2.5 shadow-[0_6px_20px_rgba(0,0,0,0.45)]">
      <p className="font-display text-xs font-extrabold uppercase tracking-wider text-duo-text-muted">
        Khoảng {label}
      </p>
      <p
        className="mt-1 font-display text-lg font-extrabold tabular-nums"
        style={{ color: entry.payload.color }}
      >
        {entry.value.toLocaleString('vi-VN')} lượt giải
      </p>
    </div>
  );
}

export function SolveDistributionChart({ data }: SolveDistributionChartProps) {
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 12, right: 12, left: -18, bottom: 4 }}>
          <CartesianGrid stroke="#202f36" strokeDasharray="4 4" vertical={false} />
          <XAxis
            dataKey="range"
            axisLine={{ stroke: '#202f36' }}
            tickLine={false}
            tick={{ fill: '#8b9ea8', fontSize: 12, fontWeight: 800 }}
          />
          <YAxis
            allowDecimals={false}
            axisLine={false}
            tickLine={false}
            tick={{ fill: '#8b9ea8', fontSize: 12, fontWeight: 700 }}
          />
          <Tooltip
            cursor={{ fill: 'rgba(255, 255, 255, 0.05)', radius: 10 }}
            content={<DarkDistributionTooltip />}
          />
          <Bar dataKey="count" radius={[12, 12, 4, 4]} maxBarSize={52}>
            {data.map((bucket) => (
              <Cell key={bucket.range} fill={bucket.color} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

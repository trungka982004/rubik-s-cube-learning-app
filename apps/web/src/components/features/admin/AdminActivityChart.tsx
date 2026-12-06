'use client';

import type { AdminDailySeriesPoint } from '@/hooks/useAdmin';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

interface AdminActivityChartProps {
  data: AdminDailySeriesPoint[];
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{
    name?: string;
    value?: number;
    color?: string;
  }>;
  label?: string;
}

function DarkActivityTooltip({ active, payload, label }: CustomTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;

  return (
    <div className="rounded-2xl border-2 border-duo-card-light-border bg-duo-card px-3.5 py-2.5 shadow-[0_6px_20px_rgba(0,0,0,0.45)]">
      <p className="font-display text-xs font-extrabold tracking-wider text-duo-text-muted uppercase">
        Ngày {label}
      </p>
      <div className="mt-1.5 flex flex-col gap-1">
        {payload.map((entry) => (
          <p
            key={entry.name}
            className="font-display text-sm font-extrabold tabular-nums"
            style={{ color: entry.color }}
          >
            {entry.name}: {(entry.value ?? 0).toLocaleString('vi-VN')}
          </p>
        ))}
      </div>
    </div>
  );
}

function formatShortDate(isoDate: string): string {
  const parts = isoDate.split('-');
  if (parts.length === 3) {
    return `${parts[2]}/${parts[1]}`;
  }
  return isoDate;
}

export function AdminActivityChart({ data }: AdminActivityChartProps) {
  const chartData = data.map((point) => ({
    ...point,
    label: formatShortDate(point.date),
  }));

  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={chartData} margin={{ top: 12, right: 12, left: -16, bottom: 4 }}>
          <CartesianGrid stroke="#202f36" strokeDasharray="4 4" vertical={false} />
          <XAxis
            dataKey="label"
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
            content={<DarkActivityTooltip />}
          />
          <Legend
            wrapperStyle={{
              paddingTop: 8,
              fontSize: 12,
              fontWeight: 700,
              color: '#8b9ea8',
            }}
          />
          <Bar
            dataKey="signups"
            name="Đăng ký mới"
            fill="#1CB0F6"
            radius={[8, 8, 2, 2]}
            maxBarSize={28}
          />
          <Bar
            dataKey="solves"
            name="Lượt giải WCA"
            fill="#58CC02"
            radius={[8, 8, 2, 2]}
            maxBarSize={28}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

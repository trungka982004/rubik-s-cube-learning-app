import { cn } from '@/lib/utils';
import type { LucideIcon } from 'lucide-react';
import Link from 'next/link';

export interface StatChipProps {
  icon: LucideIcon;
  value: string | number;
  color: 'orange' | 'blue' | 'red' | 'gold' | 'green' | 'purple';
  href?: string;
  label?: string;
  className?: string;
}

const COLOR_MAP: Record<StatChipProps['color'], string> = {
  orange: 'text-duo-orange',
  blue: 'text-duo-blue',
  red: 'text-duo-red',
  gold: 'text-duo-gold',
  green: 'text-duo-green',
  purple: 'text-duo-purple-light',
};

export function StatChip({ icon: Icon, value, color, href, label, className }: StatChipProps) {
  const inner = (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-2xl border-2 border-duo-card-border bg-duo-card px-3 py-1.5 shadow-[0_3px_0_#141b20] transition-colors hover:border-duo-card-light-border',
        className
      )}
      title={label}
    >
      <Icon className={cn('size-4 shrink-0 fill-current', COLOR_MAP[color])} />
      <span
        className={cn(
          'font-display text-xs font-extrabold tracking-wide tabular-nums sm:text-sm',
          COLOR_MAP[color]
        )}
      >
        {value}
      </span>
    </span>
  );

  if (href) {
    return (
      <Link
        href={href}
        aria-label={label ?? String(value)}
        className="cursor-pointer rounded-2xl focus-visible:outline-2 focus-visible:outline-duo-blue"
      >
        {inner}
      </Link>
    );
  }

  return inner;
}

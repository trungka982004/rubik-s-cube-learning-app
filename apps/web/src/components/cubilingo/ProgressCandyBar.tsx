import { cn } from '@/lib/utils';

export interface ProgressCandyBarProps {
  value: number;
  max?: number;
  color?: 'green' | 'blue' | 'gold' | 'orange' | 'purple' | 'red';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  label?: string;
}

const FILL_CLASSES: Record<NonNullable<ProgressCandyBarProps['color']>, string> = {
  green: 'bg-duo-green',
  blue: 'bg-duo-blue',
  gold: 'bg-duo-gold',
  orange: 'bg-duo-orange',
  purple: 'bg-duo-purple',
  red: 'bg-duo-red',
};

const HEIGHT_CLASSES: Record<NonNullable<ProgressCandyBarProps['size']>, string> = {
  sm: 'h-2.5',
  md: 'h-3.5',
  lg: 'h-4',
};

export function ProgressCandyBar({
  value,
  max = 100,
  color = 'green',
  size = 'md',
  className,
  label,
}: ProgressCandyBarProps) {
  const safeMax = max > 0 ? max : 100;
  const pct = Math.max(0, Math.min(100, (value / safeMax) * 100));

  return (
    <div
      role="progressbar"
      tabIndex={0}
      aria-label={label}
      aria-valuenow={Math.round(pct)}
      aria-valuemin={0}
      aria-valuemax={100}
      className={cn(
        'w-full overflow-hidden rounded-full bg-[#25343e] focus-visible:outline-2 focus-visible:outline-duo-blue',
        HEIGHT_CLASSES[size],
        className
      )}
    >
      <div
        className={cn(
          'relative h-full rounded-full transition-all duration-300 ease-out',
          FILL_CLASSES[color]
        )}
        style={{ width: `${pct}%` }}
      >
        {pct > 4 && (
          <div
            aria-hidden="true"
            className="absolute top-[2px] right-1.5 left-1.5 h-[3px] rounded-full bg-white/40"
          />
        )}
      </div>
    </div>
  );
}

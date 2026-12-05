import { cn } from '@/lib/utils';
import type * as React from 'react';

export interface TactileCardProps extends React.HTMLAttributes<HTMLDivElement> {
  elevated?: boolean;
  accentTop?: 'green' | 'blue' | 'gold' | 'orange' | 'red' | 'purple' | 'none';
}

const ACCENT_BAR_CLASSES: Record<NonNullable<TactileCardProps['accentTop']>, string> = {
  green: 'bg-duo-green',
  blue: 'bg-duo-blue',
  gold: 'bg-duo-gold',
  orange: 'bg-duo-orange',
  red: 'bg-duo-red',
  purple: 'bg-duo-purple',
  none: '',
};

export function TactileCard({
  className,
  elevated = false,
  accentTop = 'none',
  children,
  ...props
}: TactileCardProps) {
  return (
    <div
      className={cn(
        'relative overflow-hidden rounded-3xl border-2 p-5 sm:p-6 tactile-card-shadow',
        elevated
          ? 'border-duo-card-light-border bg-duo-card-light'
          : 'border-duo-card-border bg-duo-card',
        className
      )}
      {...props}
    >
      {accentTop !== 'none' && (
        <div
          aria-hidden="true"
          className={cn('absolute inset-x-0 top-0 h-1.5', ACCENT_BAR_CLASSES[accentTop])}
        />
      )}
      {children}
    </div>
  );
}

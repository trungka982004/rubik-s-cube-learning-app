import { cn } from '@/lib/utils';
import type * as React from 'react';

export interface KeycapBadgeProps extends React.HTMLAttributes<HTMLElement> {
  color?: 'gold' | 'green' | 'blue' | 'neutral';
  size?: 'sm' | 'md' | 'lg';
}

const COLOR_CLASSES: Record<NonNullable<KeycapBadgeProps['color']>, string> = {
  gold: 'border-duo-gold/40 bg-[#25343e] text-duo-gold shadow-[0_3px_0_#141b20]',
  green: 'border-duo-green/40 bg-duo-green/15 text-duo-green shadow-[0_3px_0_#1f4d00]',
  blue: 'border-duo-blue/40 bg-duo-blue/15 text-duo-blue shadow-[0_3px_0_#0e5c82]',
  neutral: 'border-duo-card-light-border bg-duo-card-light text-white shadow-[0_3px_0_#141b20]',
};

const SIZE_CLASSES: Record<NonNullable<KeycapBadgeProps['size']>, string> = {
  sm: 'min-w-7 px-2 py-0.5 text-xs',
  md: 'min-w-9 px-2.5 py-1 text-sm',
  lg: 'min-w-11 px-3 py-1.5 text-base',
};

export function KeycapBadge({
  className,
  color = 'gold',
  size = 'md',
  children,
  ...props
}: KeycapBadgeProps) {
  return (
    <code
      className={cn(
        'inline-flex items-center justify-center rounded-xl border-2 font-mono font-extrabold tracking-tight',
        COLOR_CLASSES[color],
        SIZE_CLASSES[size],
        className
      )}
      {...props}
    >
      {children}
    </code>
  );
}

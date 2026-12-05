'use client';

import { audioService } from '@/lib/audio';
import { cn } from '@/lib/utils';
import { Slot } from '@radix-ui/react-slot';
import { type VariantProps, cva } from 'class-variance-authority';
import type * as React from 'react';

const tactileButtonVariants = cva(
  'inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-2xl font-display font-extrabold uppercase tracking-wider select-none transition-all duration-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-duo-blue disabled:pointer-events-none disabled:opacity-50',
  {
    variants: {
      variant: {
        green: 'bg-duo-green text-white hover:brightness-105 tactile-shadow-green',
        blue: 'bg-duo-blue text-white hover:brightness-105 tactile-shadow-blue',
        gold: 'bg-duo-gold text-[#1a1c1c] hover:brightness-105 tactile-shadow-gold',
        orange: 'bg-duo-orange text-white hover:brightness-105 tactile-shadow-orange',
        red: 'bg-duo-red text-white hover:brightness-105 tactile-shadow-red',
        purple: 'bg-duo-purple text-white hover:brightness-105 tactile-shadow-purple',
        neutral:
          'border-2 border-duo-card-light-border bg-duo-card-light text-duo-text hover:border-duo-blue/50 tactile-shadow-neutral',
        ghost:
          'border-2 border-transparent bg-transparent text-duo-text-muted hover:bg-white/5 hover:text-white',
      },
      size: {
        sm: 'h-9 px-3.5 text-xs',
        md: 'h-11 px-5 text-xs sm:text-sm',
        lg: 'h-13 px-6 text-sm',
        icon: 'size-10 p-0',
      },
      fullWidth: {
        true: 'w-full',
        false: '',
      },
    },
    defaultVariants: {
      variant: 'green',
      size: 'md',
      fullWidth: false,
    },
  }
);

export interface TactileButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof tactileButtonVariants> {
  asChild?: boolean;
  playClickSound?: boolean;
}

export function TactileButton({
  className,
  variant,
  size,
  fullWidth,
  asChild = false,
  playClickSound = true,
  onClick,
  ...props
}: TactileButtonProps) {
  const Comp = asChild ? Slot : 'button';

  const handleClick: React.MouseEventHandler<HTMLButtonElement> = (event) => {
    if (playClickSound && !props.disabled) {
      audioService.playSound('click');
    }
    onClick?.(event);
  };

  return (
    <Comp
      className={cn(tactileButtonVariants({ variant, size, fullWidth, className }))}
      onClick={handleClick}
      {...props}
    />
  );
}

export { tactileButtonVariants };

import { cn } from '@/lib/utils';
import type * as React from 'react';

export type InputProps = React.InputHTMLAttributes<HTMLInputElement>;

function Input({ className, type, ...props }: InputProps) {
  return (
    <input
      type={type}
      className={cn(
        'flex h-12 w-full rounded-2xl border-2 border-duo-card-light-border bg-duo-bg px-4 py-2.5 text-sm font-bold text-white placeholder:font-semibold placeholder:text-duo-text-subtle transition-colors focus-visible:border-duo-blue focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-duo-blue/25 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-duo-red aria-invalid:ring-duo-red/25',
        className
      )}
      {...props}
    />
  );
}

export { Input };

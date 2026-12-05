'use client';

import { cn } from '@/lib/utils';
import * as SwitchPrimitive from '@radix-ui/react-switch';
import type * as React from 'react';

function Switch({
  className,
  ...props
}: React.ComponentPropsWithoutRef<typeof SwitchPrimitive.Root>) {
  return (
    <SwitchPrimitive.Root
      className={cn(
        'peer inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full border-2 border-duo-card-light-border bg-duo-bg p-0.5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-duo-blue disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:border-duo-green-dark data-[state=checked]:bg-duo-green',
        className
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb
        className={cn(
          'pointer-events-none block size-5 rounded-full bg-white shadow-md transition-transform data-[state=checked]:translate-x-5 data-[state=unchecked]:translate-x-0'
        )}
      />
    </SwitchPrimitive.Root>
  );
}

export { Switch };

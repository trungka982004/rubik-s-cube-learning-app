'use client';

import { cn } from '@/lib/utils';
import * as TabsPrimitive from '@radix-ui/react-tabs';
import type * as React from 'react';

const Tabs = TabsPrimitive.Root;

function TabsList({
  className,
  ...props
}: React.ComponentPropsWithoutRef<typeof TabsPrimitive.List>) {
  return (
    <TabsPrimitive.List
      className={cn(
        'inline-flex items-center gap-1.5 rounded-2xl border-2 border-duo-border bg-duo-card p-1.5',
        className
      )}
      {...props}
    />
  );
}

function TabsTrigger({
  className,
  ...props
}: React.ComponentPropsWithoutRef<typeof TabsPrimitive.Trigger>) {
  return (
    <TabsPrimitive.Trigger
      className={cn(
        'inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-2 font-display text-xs font-extrabold uppercase tracking-wider text-duo-text-muted transition-all hover:text-white focus-visible:outline-2 focus-visible:outline-duo-blue disabled:pointer-events-none disabled:opacity-50 data-[state=active]:border-duo-blue-dark data-[state=active]:bg-duo-blue/15 data-[state=active]:text-duo-blue data-[state=active]:shadow-[0_3px_0_#1899d6]',
        className
      )}
      {...props}
    />
  );
}

function TabsContent({
  className,
  ...props
}: React.ComponentPropsWithoutRef<typeof TabsPrimitive.Content>) {
  return (
    <TabsPrimitive.Content
      className={cn(
        'mt-4 outline-none focus-visible:outline-2 focus-visible:outline-duo-blue',
        className
      )}
      {...props}
    />
  );
}

export { Tabs, TabsContent, TabsList, TabsTrigger };

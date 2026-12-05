import { AppShell } from '@/components/layout/AppShell';
import type { ReactNode } from 'react';

export default function AppGroupLayout({ children }: { children: ReactNode }) {
  return <AppShell>{children}</AppShell>;
}

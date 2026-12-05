import type { ReactNode } from 'react';

export default function ImmersiveLayout({ children }: { children: ReactNode }) {
  return <div className="min-h-dvh bg-duo-bg text-duo-text">{children}</div>;
}

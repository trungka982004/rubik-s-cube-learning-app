import { QueryProvider } from '@/components/providers/QueryProvider';
import type { Metadata, Viewport } from 'next';
import { JetBrains_Mono, Nunito_Sans, Rubik } from 'next/font/google';
import type { ReactNode } from 'react';
import { Toaster } from 'sonner';
import './globals.css';

const rubik = Rubik({
  subsets: ['latin', 'latin-ext'],
  variable: '--font-rubik',
  display: 'swap',
});

const nunitoSans = Nunito_Sans({
  subsets: ['latin', 'vietnamese'],
  variable: '--font-nunito-sans',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin', 'vietnamese'],
  variable: '--font-jetbrains-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: {
    default: 'CubiLingo — Học Giải Rubik 3D & Speedcubing CFOP',
    template: '%s | CubiLingo',
  },
  description:
    'Nền tảng học giải Rubik 3x3 CFOP tương tác 3D, phòng bấm giờ WCA 2x2–5x5 và phòng luyện thuật toán Algorithm Gym theo phong cách gamification.',
  icons: {
    icon: '/images/favicon.png',
  },
};

export const viewport: Viewport = {
  themeColor: '#131F24',
  colorScheme: 'dark',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="vi"
      className={`dark ${rubik.variable} ${nunitoSans.variable} ${jetbrainsMono.variable}`}
    >
      <body className="min-h-dvh bg-duo-bg font-sans text-duo-text antialiased selection:bg-duo-green/30 selection:text-white">
        <QueryProvider>
          {children}
          <Toaster
            theme="dark"
            position="top-right"
            richColors
            toastOptions={{
              className:
                '!rounded-2xl !border-2 !border-duo-card-light-border !bg-duo-card !text-white !font-sans !shadow-[0_4px_0_#141b20]',
            }}
          />
        </QueryProvider>
      </body>
    </html>
  );
}

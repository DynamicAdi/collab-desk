import type { Metadata } from 'next';
import { env } from '@/lib/env';
import { ThemeProvider } from '@/components/ThemeProvider';
import '@fontsource-variable/dm-sans';
import './globals.css';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: env.appName, robots: { index: false } };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="h-full" suppressHydrationWarning>
      <body className="min-h-full">
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}

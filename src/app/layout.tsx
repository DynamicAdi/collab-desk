import type { Metadata } from 'next';
import { env } from '@/lib/env';
import { ThemeProvider } from '@/components/ThemeProvider';
import './globals.css';
import { dm, inter, local } from '@/assets/fonts/fonts';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: env.appName, robots: { index: false } };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`h-full ${inter.variable} ${dm.variable} ${local.variable}`} suppressHydrationWarning>
      <body className="min-h-full">
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}

import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, Layers3 } from 'lucide-react';
import { env } from '@/lib/env';

export const metadata: Metadata = {
  title: `${env.appName} · Creator business workspace`,
  description: 'Manage creator collaborations, deliverables, invoices, and payments in one workspace.',
  robots: { index: true, follow: true },
};

export default function Home() {
  return (
    <main className="min-h-screen bg-canvas text-ink">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6 sm:px-10">
        <Link href="/" className="flex items-center gap-3 font-medium tracking-tight no-underline">
          <span className="grid size-10 place-items-center rounded-xl bg-primary text-primary-ink"><Layers3 size={19} /></span>
          {env.appName}
        </Link>
        <Link href="/login" className="btn">Sign in</Link>
      </header>
      <section className="mx-auto flex min-h-[72vh] max-w-6xl flex-col items-start justify-center px-6 py-20 sm:px-10">
        <span className="mb-6 rounded-full border border-line bg-card px-3 py-1.5 text-xs font-medium text-muted">Creator business workspace</span>
        <h1 className="max-w-3xl text-[clamp(2.5rem,7vw,5rem)] font-medium leading-[1.04] tracking-[-0.06em]">
          Your creator business, in one clear view.
        </h1>
        <p className="mt-6 max-w-xl text-base leading-7 text-muted sm:text-lg">
          Keep brand collaborations, deliverables, invoices, and payments organized in one calm, focused workspace.
        </p>
        <Link href="/login" className="btn p mt-8 inline-flex items-center gap-2">
          Open your workspace <ArrowRight size={16} aria-hidden="true" />
        </Link>
        <p className="mt-12 text-sm text-muted">Creator profiles are shared at <code>/username</code>.</p>
      </section>
      <footer className="mx-auto max-w-6xl border-t border-line px-6 py-6 text-xs text-muted sm:px-10">
        {env.appName} · Built for independent creators
      </footer>
    </main>
  );
}

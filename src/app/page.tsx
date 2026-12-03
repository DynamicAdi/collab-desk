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
      <header className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-5 sm:px-10 sm:py-6">
        <Link href="/" className="flex items-center gap-3 font-medium tracking-tight no-underline">
          <span className="grid size-10 place-items-center rounded-xl bg-primary text-primary-ink"><Layers3 size={19} /></span>
          {env.appName}
        </Link>
        <Link href="/login" className="btn">Sign in</Link>
      </header>
      <section className="mx-auto flex min-h-[70vh] max-w-6xl flex-col items-start justify-center px-5 py-12 sm:px-10 sm:py-20">
        <span className="mb-5 rounded-full border border-line bg-card px-3 py-1.5 text-xs font-medium text-muted sm:mb-6">Creator business workspace</span>
        <h1 className="max-w-3xl text-[clamp(2.15rem,7vw,5rem)] font-medium leading-[1.05] tracking-[-0.055em]">
          Your creator business, in one clear view.
        </h1>
        <p className="mt-5 max-w-xl text-base leading-7 text-muted sm:mt-6 sm:text-lg">
          Keep brand collaborations, deliverables, invoices, and payments organized in one calm, focused workspace.
        </p>
        <Link href="/login" className="btn p mt-7 inline-flex items-center gap-2 sm:mt-8">
          Open your workspace <ArrowRight size={16} aria-hidden="true" />
        </Link>
        <p className="mt-10 text-sm text-muted sm:mt-12">Creator profiles are shared at <code>/username</code>.</p>
      </section>
      <footer className="mx-auto max-w-6xl border-t border-line px-5 py-6 text-xs text-muted sm:px-10">
        {env.appName} · Built for independent creators
      </footer>
    </main>
  );
}

import { Suspense } from 'react';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { env } from '@/lib/env';
import { currentUser } from '@/lib/auth';
import { LoginForm } from '@/components/LoginForm';
import { ThemeToggle } from '@/components/ThemeToggle';
import { ArrowRight, BadgeCheck, Layers3, ShieldCheck, Sparkles } from 'lucide-react';

export default async function Login() {
  if (await currentUser()) redirect('/dashboard');
  return (
    <div className="auth-layout">
      <section className="auth-showcase">
        <Link href="/" className="auth-brand">
          <span className="brand-mark"><Layers3 size={20} strokeWidth={2.2} /></span>
          <span>{env.appName}</span>
        </Link>
        <div className="auth-showcase-copy">
          <span className="auth-kicker"><Sparkles size={15} /> THE CREATOR OPERATIONS DESK</span>
          <h1>Make every collaboration feel effortless.</h1>
          <p>One calm, organized space for your brand partnerships, deliverables, payments, and publishing workflow.</p>
          <div className="auth-feature-list">
            <div><BadgeCheck size={18} /><span>Stay on top of every deliverable</span></div>
            <div><BadgeCheck size={18} /><span>Keep invoices and payments in sync</span></div>
            <div><BadgeCheck size={18} /><span>Plan content and automate replies</span></div>
          </div>
        </div>
        <div className="auth-trust"><ShieldCheck size={16} /> Private workspace · access by invitation only</div>
      </section>
      <main className="auth-content">
        <div className="auth-mobile-bar">
          <Link href="/" className="brand-lockup">
            <span className="brand-mark"><Layers3 size={18} strokeWidth={2.2} /></span>
            <span><strong>{env.appName}</strong></span>
          </Link>
          <ThemeToggle />
        </div>
        <ThemeToggle className="auth-theme-toggle" />
        <div className="auth-card">
          <span className="auth-card-icon"><ShieldCheck size={20} /></span>
          <p className="auth-eyebrow">WELCOME BACK</p>
          <h2>Sign in to your workspace</h2>
          <p className="auth-description">Use the email and password provided by your workspace owner.</p>
          <Suspense><LoginForm /></Suspense>
          <p className="auth-invite-note">Need an account? <Link href="/register">Request an invitation <ArrowRight size={14} /></Link></p>
        </div>
        <p className="auth-legal">Secure access for your creator business.</p>
      </main>
    </div>
  );
}

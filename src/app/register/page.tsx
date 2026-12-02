import Link from 'next/link';
import { redirect } from 'next/navigation';
import { currentUser } from '@/lib/auth';
import { env } from '@/lib/env';
import { ThemeToggle } from '@/components/ThemeToggle';
import { ArrowLeft, KeyRound, Layers3, Mail } from 'lucide-react';

export default async function Register() {
  if (await currentUser()) redirect('/dashboard');

  return (
    <main className="invite-page">
      <div className="invite-brand-row">
        <Link href="/login" className="auth-brand invite-brand">
          <span className="brand-mark"><Layers3 size={20} strokeWidth={2.2} /></span>
          <span>{env.appName}</span>
        </Link>
        <ThemeToggle />
      </div>
      <section className="invite-card">
        <span className="invite-icon"><KeyRound size={22} /></span>
        <p className="auth-eyebrow">PRIVATE WORKSPACE</p>
        <h1>Invitations keep your workspace yours.</h1>
        <p className="auth-description">{env.appName} contains private brand, campaign, and payment information. New accounts are created by the workspace owner.</p>
        <div className="invite-contact">
          <Mail size={17} />
          <span>Ask your workspace owner to add your work email. They’ll send your sign-in details directly.</span>
        </div>
        <Link href="/login" className="invite-back"><ArrowLeft size={15} /> Back to sign in</Link>
      </section>
    </main>
  );
}

import { requireUser } from '@/lib/auth';
import { env } from '@/lib/env';
import { prisma } from '@/lib/prisma';
import { getProfile, getPublicProfileUrl, stats } from '@/lib/data';
import { mediaPath } from '@/lib/uploads';
import { Nav } from '@/components/Nav';
import { ApiButton } from '@/components/Form';
import { DashboardTopbar } from '@/components/DashboardTopbar';
import Link from 'next/link';
import { ArrowUpRight, Layers3, LogOut } from 'lucide-react';

export default async function DashLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const [p, st, failed, drafts, publicProfileUrl] = await Promise.all([
    getProfile(),
    stats(),
    prisma.igPost.count({ where: { status: 'FAILED' } }),
    prisma.invoice.count({ where: { status: 'DRAFT' } }),
    getPublicProfileUrl(),
  ]);
  const owner = user.role === 'OWNER';
  const items = [
    { href: '/dashboard', label: 'Overview' },
    { href: '/dashboard/collabs', label: 'Collabs' },
    { href: '/dashboard/brands', label: 'Brands' },
    { href: '/dashboard/deliverables', label: 'Deliverables' },
    { href: '/dashboard/payments', label: 'Payments', count: st.toCheck },
    { href: '/dashboard/invoices', label: 'Invoices', count: drafts },
    ...(env.brandRequests ? [{ href: '/dashboard/requests', label: 'Requests', count: st.newRequests }] : []),
    { href: '/dashboard/profile', label: 'My profile' },
    { href: '/dashboard/schedule', label: 'Schedule posts', count: failed, group: 'Instagram' },
    { href: '/dashboard/auto-comments', label: 'Auto comments', group: 'Instagram' },
    { href: '/dashboard/auto-dm', label: 'Auto DM replies', group: 'Instagram' },
    { href: '/dashboard/instagram', label: 'Connection', group: 'Instagram' },
    { href: '/dashboard/account', label: 'My account', group: 'Account' },
    ...(owner ? [{ href: '/dashboard/settings', label: 'Business & team', group: 'Account' }] : []),
  ];
  return (
    <div className="shell">
      <aside className="side">
        <div className="side-brand">
          <Link href="/dashboard" className="brand-lockup" aria-label="Collab Desk home">
            <span className="brand-mark"><Layers3 size={19} strokeWidth={2.2} /></span>
            <span><strong>{env.appName}</strong><small>Creator workspace</small></span>
          </Link>
        </div>
        <Nav items={items} />
        <span className="sp" />
        <div className="workspace-card">
          <div className="av">{p.photo ? <img src={mediaPath(p.photo)} alt="" /> : p.name.slice(0, 2).toUpperCase()}</div>
          <div className="workspace-user">
            <strong>{user.name}</strong>
            <span>{owner ? 'Workspace owner' : 'Team member'}</span>
          </div>
          <ApiButton url="/api/auth/logout" className="icon-btn" done="Signed out" ariaLabel="Log out">
            <LogOut size={17} />
          </ApiButton>
        </div>
        {publicProfileUrl
          ? <Link href={publicProfileUrl} target="_blank" rel="noreferrer" className="profile-link">Public creator profile <ArrowUpRight size={14} /></Link>
          : owner
            ? <Link href="/dashboard/account" className="profile-link">Set public username <ArrowUpRight size={14} /></Link>
            : <span className="profile-link">Public URL not set</span>}
      </aside>
      <div className="app-content">
        <DashboardTopbar workspace={p.name} />
        <main className="main">{children}</main>
      </div>
    </div>
  );
}

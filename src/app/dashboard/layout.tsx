import { requireUser } from '@/lib/auth';
import { env } from '@/lib/env';
import { prisma } from '@/lib/prisma';
import { getProfile, getPublicProfileUrl, stats } from '@/lib/data';
import { mediaPath } from '@/lib/uploads';
import { DashboardShell } from '@/components/DashboardShell';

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
    <DashboardShell
      appName={env.appName}
      workspace={p.name}
      photoUrl={p.photo ? mediaPath(p.photo) : ''}
      initials={p.name.slice(0, 2).toUpperCase()}
      userName={user.name}
      owner={owner}
      publicProfileUrl={publicProfileUrl || ''}
      items={items}
    >
      {children}
    </DashboardShell>
  );
}

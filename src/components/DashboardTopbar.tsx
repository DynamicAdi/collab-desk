'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ChevronRight, LockKeyhole, Menu } from 'lucide-react';
import { ThemeToggle } from './ThemeToggle';

const pageNames: Record<string, string> = {
  account: 'Account',
  'auto-comments': 'Auto comments',
  'auto-dm': 'Auto DM replies',
  brands: 'Brands',
  collabs: 'Collabs',
  deliverables: 'Deliverables',
  instagram: 'Instagram',
  invoices: 'Invoices',
  payments: 'Payments',
  profile: 'Profile',
  requests: 'Requests',
  schedule: 'Schedule',
  settings: 'Business & team',
};

export function DashboardTopbar({
  workspace,
  menuOpen = false,
  onMenuOpen,
}: {
  workspace: string;
  menuOpen?: boolean;
  onMenuOpen?: () => void;
}) {
  const pathname = usePathname();
  const segment = pathname.split('/')[2];
  const page = segment ? pageNames[segment] || 'Workspace' : 'Overview';

  return (
    <header className="app-topbar">
      <div className="topbar-leading">
        {onMenuOpen && (
          <button
            type="button"
            className="icon-btn mobile-menu-btn"
            aria-label="Open navigation menu"
            aria-expanded={menuOpen}
            onClick={onMenuOpen}
          >
            <Menu size={20} />
          </button>
        )}
        <div className="breadcrumbs">
          <Link href="/dashboard">{workspace}</Link>
          <ChevronRight size={14} aria-hidden="true" />
          <span>{page}</span>
        </div>
      </div>
      <div className="topbar-actions">
        <span className="workspace-badge"><LockKeyhole size={13} /> Private workspace</span>
        <ThemeToggle />
      </div>
    </header>
  );
}

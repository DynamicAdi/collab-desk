'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowUpRight, Layers3, LogOut, X } from 'lucide-react';
import { Nav, type NavItem } from './Nav';
import { ApiButton } from './Form';
import { DashboardTopbar } from './DashboardTopbar';

type DashboardShellProps = {
  appName: string;
  workspace: string;
  photoUrl: string;
  initials: string;
  userName: string;
  owner: boolean;
  publicProfileUrl: string;
  items: NavItem[];
  children: React.ReactNode;
};

export function DashboardShell({
  appName,
  workspace,
  photoUrl,
  initials,
  userName,
  owner,
  publicProfileUrl,
  items,
  children,
}: DashboardShellProps) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const previousOverflow = document.body.style.overflow;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [menuOpen]);

  return (
    <div className="shell">
      {menuOpen && (
        <div
          className="side-backdrop"
          aria-hidden="true"
          onClick={() => setMenuOpen(false)}
        />
      )}
      <aside className={`side ${menuOpen ? 'is-open' : ''}`} aria-label="Workspace navigation">
        <div className="side-brand">
          <Link href="/dashboard" className="brand-lockup" aria-label="Collab Desk home" onClick={() => setMenuOpen(false)}>
            <span className="brand-mark"><Layers3 size={19} strokeWidth={2.2} /></span>
            <span><strong>{appName}</strong><small>Creator workspace</small></span>
          </Link>
          <button
            type="button"
            className="icon-btn side-close"
            aria-label="Close navigation menu"
            onClick={() => setMenuOpen(false)}
          >
            <X size={19} />
          </button>
        </div>
        <Nav items={items} onNavigate={() => setMenuOpen(false)} />
        <span className="sp" />
        <div className="workspace-card">
          <div className="av">{photoUrl ? <img src={photoUrl} alt="" /> : initials}</div>
          <div className="workspace-user">
            <strong>{userName}</strong>
            <span>{owner ? 'Workspace owner' : 'Team member'}</span>
          </div>
          <ApiButton url="/api/auth/logout" className="icon-btn" done="Signed out" ariaLabel="Log out">
            <LogOut size={17} />
          </ApiButton>
        </div>
        {publicProfileUrl
          ? <Link href={publicProfileUrl} target="_blank" rel="noreferrer" className="profile-link">Public creator profile <ArrowUpRight size={14} /></Link>
          : owner
            ? <Link href="/dashboard/account" className="profile-link" onClick={() => setMenuOpen(false)}>Set public username <ArrowUpRight size={14} /></Link>
            : <span className="profile-link">Public URL not set</span>}
      </aside>
      <div className="app-content">
        <DashboardTopbar workspace={workspace} menuOpen={menuOpen} onMenuOpen={() => setMenuOpen(true)} />
        <main className="main">{children}</main>
      </div>
    </div>
  );
}

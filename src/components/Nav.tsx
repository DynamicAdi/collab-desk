'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Activity, Building2, CalendarDays, Camera, CircleDollarSign, ClipboardCheck, FileText, LayoutDashboard,
  MessageCircleReply, MessagesSquare, Settings2, UserRound,
  UsersRound, WalletCards, type LucideIcon,
} from 'lucide-react';

const icons: Record<string, LucideIcon> = {
  Overview: LayoutDashboard,
  Collabs: UsersRound,
  Brands: Building2,
  Deliverables: ClipboardCheck,
  Payments: WalletCards,
  Invoices: FileText,
  Requests: Activity,
  'My profile': UserRound,
  'Schedule posts': CalendarDays,
  'Auto comments': MessageCircleReply,
  'Auto DM replies': MessagesSquare,
  Connection: Camera,
  'My account': UserRound,
  'Business & team': Settings2,
};

export type NavItem = { href: string; label: string; count?: number; group?: string };

export function Nav({ items, onNavigate }: { items: NavItem[]; onNavigate?: () => void }) {
  const path = usePathname();
  let lastGroup = '';
  return (
    <nav className="nav">
      {items.map(i => {
        const on = i.href === '/dashboard' ? path === i.href : path.startsWith(i.href);
        const head = i.group && i.group !== lastGroup ? (lastGroup = i.group, <span className="ng" key={'g' + i.group}>{i.group}</span>) : null;
        const Icon = icons[i.label] || CircleDollarSign;
        return [head, <Link key={i.href} href={i.href} className={on ? 'on' : ''} aria-current={on ? 'page' : undefined} onClick={onNavigate}>
          <span className="nav-link-label"><Icon size={18} strokeWidth={1.8} /><span>{i.label}</span></span>
          {i.count ? <span className="ct">{i.count}</span> : null}
        </Link>];
      })}
    </nav>
  );
}

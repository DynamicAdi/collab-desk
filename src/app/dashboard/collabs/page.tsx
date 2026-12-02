import Link from 'next/link';
import { env } from '@/lib/env';
import { prisma } from '@/lib/prisma';
import { listCollabs, today } from '@/lib/data';
import { money, fmtDate, CO_ST } from '@/lib/util';
import { NewCollabModal } from '@/components/NewCollabModal';

export default async function Collabs({ searchParams }: { searchParams: Promise<{ s?: string }> }) {
  const s = (await searchParams).s || 'all';
  const [brands, list] = await Promise.all([prisma.brand.findMany({ orderBy: { name: 'asc' } }), listCollabs(s === 'all' ? {} : { status: s as any })]);
  return (<>
    <div className="page-heading-row">
      <div className="head"><div><h1>Collabs</h1><p>Every brand deal in one place.</p></div></div>
      <NewCollabModal brands={brands.map(brand => ({ id: brand.id, name: brand.name }))} today={today()} />
    </div>
    <div className="chips">{[['all', 'All'], ...Object.entries(CO_ST)].map(([k, l]) => <Link key={k} href={k === 'all' ? '?' : `?s=${k}`} className={`chip ${s === k ? 'on' : ''}`}>{l}</Link>)}</div>
    {list.length ? <div className="list">{list.map(c => (
      <Link key={c.id} href={`/dashboard/collabs/${c.id}`} className="row"><div className="t"><b>{c.name}</b><small>{c.brand.name} · {fmtDate(c.date, env.tz)}{c.source === 'BRAND' ? ' · sent by brand' : ''}</small></div><span className="nw small muted">{Number(c.amount) ? money(Number(c.amount)) : ''}</span><span className={`tag t-${c.status.toLowerCase()}`}>{CO_ST[c.status]}</span></Link>
    ))}</div> : <div className="empty">No collabs here yet.</div>}
  </>);
}

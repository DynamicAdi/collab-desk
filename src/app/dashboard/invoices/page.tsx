import Link from 'next/link';
import { env } from '@/lib/env';
import { prisma, n } from '@/lib/prisma';
import { today } from '@/lib/data';
import { money, fmtDate, isoDate, INV_ST } from '@/lib/util';
import { ApiButton } from '@/components/Form';
import { NewInvoiceModal } from '@/components/NewInvoiceModal';

export default async function Invoices({ searchParams }: { searchParams: Promise<{ s?: string }> }) {
  const s = (await searchParams).s || 'all', T = today();
  const [all, collabs, brands] = await Promise.all([
    prisma.invoice.findMany({ include: { brand: true, collab: true, payments: { where: { status: 'CONFIRMED' } } }, orderBy: [{ issueDate: 'desc' }, { createdAt: 'desc' }] }),
    prisma.collab.findMany({ where: { status: { not: 'CANCELLED' } }, include: { brand: true }, orderBy: { date: 'desc' } }),
    prisma.brand.findMany({ orderBy: { name: 'asc' } }),
  ]);
  const list = all.filter(i => s === 'all' || i.status === s);
  const paidSoFar = (i: typeof all[number]) => i.payments.reduce((sum, p) => sum + n(p.amount), 0);
  const outstanding = (i: typeof all[number]) => Math.max(0, n(i.total) - paidSoFar(i));
  const unpaid = all.filter(i => i.status === 'ISSUED');
  const overdue = unpaid.filter(i => outstanding(i) > 0 && isoDate(i.dueDate) < T);
  const sumOutstanding = (xs: typeof all) => xs.reduce((sum, i) => sum + outstanding(i), 0);
  const collected = all.reduce((sum, i) => sum + (i.status === 'PAID' ? Math.max(n(i.total), paidSoFar(i)) : paidSoFar(i)), 0);
  return (<>
    <div className="page-heading-row">
      <div className="head"><div><h1>Invoices</h1><p>GST invoices with clear balances, payment tracking and downloadable PDFs.</p></div></div>
      <NewInvoiceModal collabs={collabs.map(c => ({ id: c.id, name: c.name, brandName: c.brand.name }))} brands={brands.map(b => ({ id: b.id, name: b.name }))} />
    </div>
    <div className="nums n3"><div><span>Waiting for payment</span><b>{money(sumOutstanding(unpaid))}</b></div><div><span>Overdue balance</span><b style={{ color: overdue.length ? 'var(--bad)' : undefined }}>{money(sumOutstanding(overdue))}</b></div><div><span>Received to date</span><b>{money(collected)}</b></div></div>
    <div className="chips">{[['all', 'All'], ...Object.entries(INV_ST)].map(([k, l]) => <Link key={k} href={k === 'all' ? '?' : `?s=${k}`} className={`chip ${s === k ? 'on' : ''}`}>{l}</Link>)}</div>
    {list.length ? <div className="list">{list.map(i => {
      const late = i.status === 'ISSUED' && isoDate(i.dueDate) < T;
      const balance = outstanding(i);
      return (<div key={i.id} className="row invoice-row">
        <div className="invoice-main"><Link href={`/dashboard/invoices/${i.id}`}><b>{i.number || 'Draft'}</b> · {i.brand.name}<small>{i.collab?.name || 'Brand invoice'} · {fmtDate(i.issueDate, env.tz)}{i.status === 'ISSUED' ? ` · due ${fmtDate(i.dueDate, env.tz)}` : ''}{i.sentAt ? ' · emailed' : ''}</small></Link></div>
        <div className="invoice-value"><b>{money(i.status === 'ISSUED' ? balance : n(i.total))}</b>{i.status === 'ISSUED' && <small>{balance > 0 ? `${money(paidSoFar(i))} received · ${money(n(i.total))} total` : 'fully covered'}</small>}</div>
        <span className={`tag ${late && balance > 0 ? 't-late' : 't-' + i.status.toLowerCase()}`}>{late && balance > 0 ? 'Overdue' : INV_ST[i.status]}</span>
        {i.status === 'ISSUED' && balance > 0 && <ApiButton url={`/api/invoices/${i.id}`} method="PATCH" body={{ status: 'PAID' }} confirm={`Mark ${money(balance)} as received for ${i.number || 'this invoice'}?`} className="btn s ok" done="Marked received">Received</ApiButton>}
      </div>);
    })}</div> : <div className="empty">No invoices yet.</div>}
  </>);
}

import Link from 'next/link';
import { env } from '@/lib/env';
import { prisma } from '@/lib/prisma';
import { getProfile, getPublicProfileUrl, stats, payStatus, today } from '@/lib/data';
import { getAccount } from '@/lib/ig';
import { money, compact, ago, fmtDate, fmtDateTime, addDays, isoDate } from '@/lib/util';
import { mediaPath } from '@/lib/uploads';
import { CopyButton } from '@/components/Form';
import { requireUser } from '@/lib/auth';

export default async function Overview() {
  const user = await requireUser();
  const T = today();
  const [p, st, ig, collabs, toCheck, due, reqs, failed, next, activity, autoLog, unpaid, publicProfileUrl] = await Promise.all([
    getProfile(), stats(), getAccount(),
    prisma.collab.findMany({ where: { status: { not: 'CANCELLED' } }, include: { brand: true, payments: true } }),
    prisma.payment.findMany({ where: { status: 'TO_CHECK' }, include: { collab: { include: { brand: true } } } }),
    prisma.deliverable.findMany({ where: { status: { in: ['PENDING', 'IN_PROGRESS'] }, dueDate: { lte: new Date(addDays(T, 7) + 'T00:00:00Z') } }, include: { collab: { include: { brand: true } } }, orderBy: { dueDate: 'asc' } }),
    env.brandRequests ? prisma.collabRequest.findMany({ where: { status: 'NEW' }, orderBy: { createdAt: 'desc' } }) : [],
    prisma.igPost.count({ where: { status: 'FAILED' } }),
    prisma.igPost.findFirst({ where: { status: 'SCHEDULED' }, orderBy: { scheduledAt: 'asc' } }),
    prisma.activity.findMany({ orderBy: { createdAt: 'desc' }, take: 8 }),
    prisma.automationLog.groupBy({ by: ['kind'], where: { status: { in: ['sent', 'partial'] }, createdAt: { gt: new Date(Date.now() - 864e5) } }, _count: true }),
    prisma.invoice.findMany({ where: { status: 'ISSUED', dueDate: { lt: new Date(T + 'T00:00:00Z') } }, include: { brand: true } }),
    getPublicProfileUrl(),
  ]);
  const todo: { cls: string; tag: string; text: string; sub: string; href: string; cta: string }[] = [];
  if (failed) todo.push({ cls: 't-failed', tag: 'Post failed', text: `${failed} scheduled post${failed > 1 ? 's' : ''} could not be posted`, sub: 'Open to see why and retry', href: '/dashboard/schedule', cta: 'Fix' });
  reqs.forEach(r => todo.push({ cls: 't-new', tag: 'New request', text: `${(r.brand as any).name} wants “${(r.collab as any).name}”`, sub: (r.collab as any).budget ? money((r.collab as any).budget) + ' budget' : '', href: '/dashboard/requests', cta: 'See' }));
  toCheck.forEach(x => todo.push({ cls: 't-to_check', tag: 'Check proof', text: `${x.collab.brand.name} says they paid ${money(Number(x.amount))}`, sub: x.collab.name, href: `/dashboard/collabs/${x.collabId}`, cta: 'Check' }));
  unpaid.forEach(i => todo.push({ cls: 't-late', tag: 'Invoice overdue', text: `${i.number} · ${money(Number(i.total))} from ${i.brand.name}`, sub: `Was due ${fmtDate(i.dueDate, env.tz)}`, href: `/dashboard/invoices/${i.id}`, cta: 'Open' }));
  collabs.map(c => ({ c, s: payStatus(c, c.payments) })).filter(({ s }) => (s.state === 'pending' || s.state === 'advance') && s.days >= 0 && s.balance > 0).sort((a, b) => b.s.days - a.s.days).slice(0, 5)
    .forEach(({ c, s }) => todo.push({ cls: s.days > 30 ? 't-late' : 't-due', tag: `${s.days} days`, text: `${money(s.balance)} pending from ${c.brand.name}`, sub: c.name, href: `/dashboard/collabs/${c.id}`, cta: 'Open' }));
  due.forEach(d => { const late = isoDate(d.dueDate) < T; todo.push({ cls: late ? 't-late' : 't-sent', tag: late ? 'Late' : 'Due ' + fmtDate(d.dueDate, env.tz), text: d.title, sub: `${d.collab.brand.name} · ${d.platform}`, href: `/dashboard/collabs/${d.collabId}`, cta: 'Open' }); });
  const autoN = (k: string) => autoLog.find(a => a.kind === k)?._count || 0;

  return (<>
    <div className="box overview-hero">
      <div className="overview-hero-id">
        <div className="av big">{p.photo ? <img src={mediaPath(p.photo)} alt="" /> : p.name.slice(0, 2).toUpperCase()}</div>
        <div className="overview-hero-copy"><h1>Hi {p.name.split(' ')[0]}</h1><p className="muted">{compact(st.followers)} followers · {st.visits} profile visits by brands</p></div>
      </div>
      <div className="acts overview-hero-actions">{publicProfileUrl ? <><CopyButton text={publicProfileUrl} label="Copy profile link" /><a className="btn p" href={publicProfileUrl} target="_blank" rel="noreferrer">See what brands see</a></> : user.role === 'OWNER' ? <Link className="btn p" href="/dashboard/account">Set your public username</Link> : <span className="small muted">Ask the workspace owner to set a public URL.</span>}</div>
    </div>
    <div className="nums">
      <div><span>Money received</span><b>{money(st.received)}</b></div>
      <div><span>Money pending</span><b style={{ color: st.pending ? 'var(--warn)' : undefined }}>{money(st.pending)}</b></div>
      <div><span>Active collabs</span><b>{st.active}</b></div>
      <div><span>Oldest pending</span><b>{st.oldestDays} days</b></div>
    </div>
    <div className="cols">
      <section className="box"><h2>To do</h2>
        {todo.length ? todo.map((t, i) => <div className="row" key={i}><span className={`tag ${t.cls}`}>{t.tag}</span><div className="t">{t.text}<small>{t.sub}</small></div><Link className="btn s" href={t.href}>{t.cta}</Link></div>)
          : <div className="empty">All clear. Nothing waiting on you.</div>}
      </section>
      <div className="stackg">
        <section className="soft"><h2>Instagram</h2>
          {ig.token ? <dl className="kv"><dt>Account</dt><dd>@{ig.username}</dd><dt>Next post</dt><dd>{next ? fmtDateTime(next.scheduledAt, env.tz) : <Link href="/dashboard/schedule">Schedule one</Link>}</dd><dt>Last 24h</dt><dd>{autoN('comment')} comment replies · {autoN('dm')} DM replies</dd></dl>
            : <><p className="muted small">Connect Instagram to schedule posts and auto-reply to comments and DMs.</p><Link className="btn p s" style={{ marginTop: 12 }} href="/dashboard/instagram">Connect</Link></>}
        </section>
        <section className="soft"><h2>Recent</h2>{activity.length ? <ul className="feed">{activity.map(a => <li key={a.id}>{a.text}<time>{ago(a.createdAt)}</time></li>)}</ul> : <p className="muted small">Nothing yet</p>}</section>
      </div>
    </div>
  </>);
}

import Link from 'next/link';
import { notFound } from 'next/navigation';
import { env } from '@/lib/env';
import { prisma } from '@/lib/prisma';
import { getPublicProfileUrl } from '@/lib/data';
import { money, fmtDate, ago, wa } from '@/lib/util';
import { ApiButton, CopyButton } from '@/components/Form';
import type { CollabRequest } from '@/generated/prisma/client';
import { requireUser } from '@/lib/auth';

function Card({ r }: { r: CollabRequest }) {
  const br = r.brand as any, co = r.collab as any;
  return (<div className="box" style={{ marginBottom: 12 }}>
    <div className="acts" style={{ justifyContent: 'space-between' }}><div><b>{co.name}</b><div className="small muted">from {br.name} · {ago(r.createdAt)}</div></div>{r.status !== 'NEW' && <span className={`tag t-${r.status.toLowerCase()}`}>{r.status === 'ACCEPTED' ? 'Accepted' : 'Declined'}</span>}</div>
    <div className="g2" style={{ marginTop: 14 }}>
      <dl className="kv"><dt>Contact</dt><dd>{br.contact || '—'}</dd><dt>Phone</dt><dd>{br.phone || '—'}</dd><dt>Email</dt><dd>{br.email || '—'}</dd>{br.gstin && <><dt>GSTIN</dt><dd>{br.gstin}</dd></>}</dl>
      <dl className="kv"><dt>Date</dt><dd>{fmtDate(co.date, env.tz)}</dd><dt>Budget</dt><dd>{co.budget ? money(co.budget) : '—'}</dd><dt>Wants</dt><dd>{co.deliverables || '—'}</dd></dl>
    </div>
    {co.brief && <p className="pre soft small" style={{ marginTop: 12, padding: 12 }}>{co.brief}</p>}
    {br.details && <p className="small muted" style={{ marginTop: 8 }}>About the brand: {br.details}</p>}
    {r.status === 'NEW' ? <div className="acts" style={{ marginTop: 14 }}>
      <ApiButton url={`/api/requests/${r.id}/accept`} className="btn p">Accept</ApiButton>
      <ApiButton url={`/api/requests/${r.id}/decline`} confirm="Decline this request? The brand gets a polite email." className="btn">Decline</ApiButton>
      {br.phone && <a className="btn" target="_blank" rel="noopener" href={wa(br.phone, `Hi ${br.contact || ''}, about your collab request “${co.name}”`)}>WhatsApp them</a>}
    </div> : r.collabId && <Link className="btn s" style={{ marginTop: 12 }} href={`/dashboard/collabs/${r.collabId}`}>Open collab</Link>}
  </div>);
}

export default async function Requests() {
  if (!env.brandRequests) notFound();
  const [rs, publicProfileUrl, user] = await Promise.all([
    prisma.collabRequest.findMany({ orderBy: { createdAt: 'desc' } }),
    getPublicProfileUrl(),
    requireUser(),
  ]);
  const nw = rs.filter(r => r.status === 'NEW'), old = rs.filter(r => r.status !== 'NEW');
  return (<>
    <div className="head"><div><h1>Requests</h1><p>Brands who filled “Start a collab” on your profile. Accepting emails them and adds the collab.</p></div><span className="sp" />
      {publicProfileUrl ? <CopyButton text={publicProfileUrl} label="Copy profile link" /> : user.role === 'OWNER' ? <Link href="/dashboard/account" className="btn">Set public username</Link> : <span className="small muted">Ask the workspace owner to set a public URL.</span>}
    </div>
    {nw.length ? nw.map(r => <Card key={r.id} r={r} />) : <div className="empty">No new requests. Share your profile link with brands.</div>}
    {old.length > 0 && <><h2 style={{ marginTop: 26 }}>Earlier</h2>{old.map(r => <Card key={r.id} r={r} />)}</>}
  </>);
}

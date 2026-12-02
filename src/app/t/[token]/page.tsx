import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { env } from '@/lib/env';
import { n } from '@/lib/prisma';
import { getProfile, trackData } from '@/lib/data';
import { money, fmtDate, CO_ST, DL_ST, INV_ST, safeUrl, wa, accentStyle } from '@/lib/util';
import { ApiForm, FilePick } from '@/components/Form';
import { PayTag } from '@/components/PayTag';

export const metadata: Metadata = { robots: { index: false } };

// Brand's private tracking page (full edition)
export default async function Track({ params }: { params: Promise<{ token: string }> }) {
  if (!env.brandRequests) notFound();
  const { token } = await params;
  const [t, p] = await Promise.all([trackData(token), getProfile()]);
  if (!t) notFound();
  if ('waiting' in t) {
    const [tag, msg] = t.waiting === 'DECLINED' ? ['Not this time', `${p.name} can’t take up this collab right now.`] : ['Request sent', `Waiting for ${p.name} to accept. Check this page again soon.`];
    return <div className="pub"><p className="muted small">{t.request.brand} × {p.name}</p><h1 style={{ marginTop: 6 }}>{t.request.name}</h1>
      <div className="soft" style={{ marginTop: 20 }}><span className={`tag ${t.waiting === 'DECLINED' ? 't-declined' : 't-new'}`}>{tag}</span><p style={{ marginTop: 10 }}>{msg}</p></div></div>;
  }
  const { collab: c, pay } = t;
  return (
    <div className="pub" style={accentStyle(p.accent)}>
      <p className="muted small">{c.brand.name} × {p.name}</p><h1 style={{ marginTop: 6 }}>{c.name}</h1>
      <div className="acts" style={{ marginTop: 10 }}><span className={`tag t-${c.status.toLowerCase()}`}>{CO_ST[c.status]}</span><span className="muted small">Collab date {fmtDate(c.date, env.tz)}</span></div>
      <div className="sec"><h2>Deliverables</h2>{c.deliverables.length ? <div className="list">{c.deliverables.map(d => (
        <div className="row" key={d.id}><div className="t">{d.title}<small>{d.platform} · due {fmtDate(d.dueDate, env.tz)}</small></div>{d.status === 'LIVE' && d.link && <a className="btn s" href={safeUrl(d.link)} target="_blank" rel="noopener">View ↗</a>}<span className={`tag t-${d.status.toLowerCase()}`}>{DL_ST[d.status]}</span></div>))}</div>
        : <p className="muted">The creator will add these soon.</p>}</div>
      {c.invoices.length > 0 && <div className="sec"><h2>Invoices</h2><div className="list">{c.invoices.map(i => (
        <div className="row" key={i.id}><div className="t"><b>{i.number}</b><small>Due {fmtDate(i.dueDate, env.tz)}</small></div><b className="nw">{money(n(i.total))}</b><span className={`tag t-${i.status.toLowerCase()}`}>{INV_ST[i.status]}</span><a className="btn s" href={`/api/public/track/${token}/invoices/${i.id}`} target="_blank">PDF</a></div>))}</div></div>}
      <div className="sec"><h2>Payment</h2>
        <div className="box"><div className="acts" style={{ justifyContent: 'space-between' }}><PayTag s={pay} /><span className="muted small">{pay.toCheck ? 'Your proof is being checked' : ''}</span></div>
          <dl className="kv" style={{ marginTop: 14 }}><dt>Total</dt><dd>{pay.amount ? money(pay.amount) : '—'}</dd><dt>Paid</dt><dd>{money(pay.paid)}</dd><dt>Left to pay</dt><dd><b>{money(pay.balance)}</b></dd></dl>
          {c.payments.map(x => <div className="row" key={x.id}><div className="t">{money(n(x.amount))} · {x.kind === 'FINAL' ? 'Final' : 'Advance'}<small>{fmtDate(x.date, env.tz)}</small></div><span className={`tag t-${x.status.toLowerCase()}`}>{x.status === 'TO_CHECK' ? 'Being checked' : x.status === 'FAILED' ? 'Not received' : 'Received'}</span></div>)}
        </div>
        {pay.state !== 'completed' && c.status !== 'CANCELLED' && <div className="soft" style={{ marginTop: 12 }}><ApiForm url={`/api/public/track/${token}/payments`} className="g2">
          <h3 className="full">Paid? Upload the screenshot</h3>
          <label className="f">Type<select name="kind" defaultValue={pay.paid ? 'FINAL' : 'ADVANCE'}><option value="ADVANCE">Advance</option><option value="FINAL">Final payment</option></select></label>
          <label className="f">Amount (₹)<input name="amount" inputMode="decimal" required defaultValue={pay.balance || ''} /></label>
          {c.invoices.length > 0 && <label className="f full">For invoice <span className="opt">(optional)</span><select name="invoiceId"><option value="">—</option>{c.invoices.map(i => <option key={i.id} value={i.id}>{i.number}</option>)}</select></label>}
          <label className="f full">UTR / reference <span className="opt">(optional)</span><input name="note" /></label>
          <FilePick name="proof" accept="image/*" label="Screenshot" required />
          <div className="full"><button className="btn p">Send proof</button></div>
        </ApiForm></div>}
      </div>
      {p.whatsapp && <p className="small muted" style={{ marginTop: 30 }}>Questions? <a href={wa(p.whatsapp, `Hi, about “${c.name}”`)} target="_blank" rel="noopener">WhatsApp {p.name}</a></p>}
    </div>
  );
}

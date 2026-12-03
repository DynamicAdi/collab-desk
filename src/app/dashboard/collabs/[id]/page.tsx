import Link from 'next/link';
import { notFound } from 'next/navigation';
import { env } from '@/lib/env';
import { prisma, n } from '@/lib/prisma';
import { payStatus, today } from '@/lib/data';
import { money, fmtDate, isoDate, CO_ST, DL_ST, INV_ST, PLATFORMS, safeUrl } from '@/lib/util';
import { mediaPath } from '@/lib/uploads';
import { ApiForm, ApiButton, AutoSelect, FilePick, CopyButton } from '@/components/Form';
import { PayTag, PaymentStatusTag } from '@/components/PayTag';

const PAYMENT_STATUSES: [string, string][] = [['CONFIRMED', 'Received'], ['TO_CHECK', 'Pending'], ['FAILED', 'Not received']];

export default async function CollabPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const c = await prisma.collab.findUnique({ where: { id }, include: { brand: true, deliverables: { orderBy: [{ dueDate: 'asc' }, { createdAt: 'asc' }] }, payments: { orderBy: { date: 'asc' } }, invoices: { orderBy: { createdAt: 'asc' } } } });
  if (!c) notFound();
  const brands = await prisma.brand.findMany({ orderBy: { name: 'asc' }, select: { id: true, name: true } });
  const b = c.brand, ps = payStatus(c, c.payments), issued = c.invoices.filter(i => i.status === 'ISSUED' || i.status === 'PAID');
  return (<>
    <div className="head"><div><Link href="/dashboard/collabs" className="small muted">← Collabs</Link><h1 style={{ marginTop: 6 }}>{c.name}</h1><p>{b.name} · {fmtDate(c.date, env.tz)}</p></div><span className="sp" />
      <div className="acts">
        <AutoSelect url={`/api/collabs/${c.id}`} name="status" value={c.status} label="Collab status" options={Object.entries(CO_ST)} />
        {env.brandRequests && <CopyButton text={`${env.appUrl}/t/${c.trackToken}`} label="Copy brand link" />}
      </div></div>
    <div className="cols">
      <div className="stackg">
        <section className="box"><h2>Brief &amp; key messages</h2><p className="pre">{c.brief || <span className="muted">No brief added.</span>}</p></section>
        <section className="box"><h2>Deliverables</h2>
          {c.deliverables.map(d => (
            <div className="row" key={d.id}><div className="t">{d.title}<small>{d.platform} · due {fmtDate(d.dueDate, env.tz)}{d.link ? <> · <a href={safeUrl(d.link)} target="_blank" rel="noopener">link</a></> : null}</small></div>
              <div className="acts row-actions">
                <AutoSelect url={`/api/deliverables/${d.id}`} name="status" value={d.status} label="Status" options={Object.entries(DL_ST)} />
                <ApiButton url={`/api/deliverables/${d.id}`} method="DELETE" confirm="Delete this deliverable?" className="btn s d">✕</ApiButton>
              </div></div>))}
          {!c.deliverables.length && <p className="muted small">Add the reels, videos and posts for this collab.</p>}
          <p className="small muted" style={{ marginTop: 8 }}>Marking one <b>Live</b> emails the brand.</p>
          <details className="add" style={{ marginTop: 12, marginBottom: 0 }}><summary>Add deliverable</summary>
            <ApiForm url="/api/deliverables" className="g2" extra={{ collabId: c.id }}>
              <label className="f full">What to post<input name="title" required placeholder="e.g. 1 reel, unboxing" /></label>
              <label className="f">Platform<select name="platform">{PLATFORMS.map(p => <option key={p}>{p}</option>)}</select></label>
              <label className="f">Due date<input type="date" name="dueDate" /></label>
              <label className="f">Status<select name="status">{Object.entries(DL_ST).map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label>
              <label className="f">Link <span className="opt">(optional)</span><input name="link" placeholder="Draft or live post" /></label>
              <div className="full"><button className="btn p">Add</button></div></ApiForm></details>
        </section>
        <details className="add"><summary>Edit collab</summary>
          <ApiForm url={`/api/collabs/${c.id}`} method="PATCH" className="g2" reset={false}>
            <label className="f full">Brand<select name="brandId" defaultValue={c.brandId}>{brands.map(x => <option key={x.id} value={x.id}>{x.name}</option>)}</select></label>
            <label className="f full">Collab name<input name="name" defaultValue={c.name} required /></label>
            <label className="f">Collab date<input type="date" name="date" defaultValue={isoDate(c.date)} required /></label>
            <label className="f">Total amount (₹)<input name="amount" defaultValue={n(c.amount) || ''} inputMode="decimal" /></label>
            <label className="f full">Brief &amp; key messages<textarea name="brief" defaultValue={c.brief} /></label>
            <div className="full acts"><button className="btn p">Save</button><span className="sp" /><ApiButton url={`/api/collabs/${c.id}`} method="DELETE" confirm="Delete this collab with its deliverables and payments?" className="btn s d">Delete collab</ApiButton></div></ApiForm></details>
      </div>
      <div className="stackg">
        <section className="box"><div className="acts" style={{ justifyContent: 'space-between' }}><h2 style={{ margin: 0 }}>Payment</h2><PayTag s={ps} /></div>
          <dl className="kv" style={{ margin: '14px 0' }}><dt>Total</dt><dd>{ps.amount ? money(ps.amount) : <span className="muted">Not set</span>}</dd><dt>Received</dt><dd>{money(ps.paid)}</dd><dt>Left</dt><dd><b>{money(ps.balance)}</b></dd>{ps.state !== 'completed' && ps.days >= 0 && <><dt>Waiting</dt><dd>{ps.days} days since collab date</dd></>}</dl>
          {c.payments.map(p => (
            <div className="row" key={p.id}>
              {p.proof ? <a href={mediaPath(p.proof)} target="_blank"><img className="proof" src={mediaPath(p.proof)} alt="Payment proof" /></a> : <div className="proof">No proof</div>}
              <div className="t"><b>{money(n(p.amount))}</b> · {p.kind === 'FINAL' ? 'Final' : p.kind === 'ADVANCE' ? 'Advance' : 'Other'}<small>{fmtDate(p.date, env.tz)}{p.byBrand ? ' · uploaded by brand' : ''}{p.note ? ' · ' + p.note : ''}{p.invoiceId ? ' · ' + (c.invoices.find(i => i.id === p.invoiceId)?.number || '') : ''}</small>
              </div>
              <div className="acts row-actions">
                <PaymentStatusTag status={p.status} />
                <AutoSelect url={`/api/payments/${p.id}`} name="status" value={p.status} label="Payment status" options={PAYMENT_STATUSES} />
                <ApiButton url={`/api/payments/${p.id}`} method="DELETE" confirm="Remove this payment record?" className="btn s d">✕</ApiButton>
              </div>
            </div>))}
          {ps.balance > 0 && b.email && <div style={{ marginTop: 10 }}><ApiButton url={`/api/collabs/${c.id}/remind`} confirm={`Email ${b.email} a payment reminder for ${money(ps.balance)}?`}>Send payment reminder</ApiButton></div>}
          <details className="add" style={{ marginTop: 12, marginBottom: 0 }}><summary>Add payment</summary>
            <ApiForm url="/api/payments" className="g2" extra={{ collabId: c.id }}>
              <label className="f">Type<select name="kind" defaultValue={ps.paid ? 'FINAL' : 'ADVANCE'}><option value="ADVANCE">Advance</option><option value="FINAL">Final payment</option><option value="OTHER">Other</option></select></label>
              <label className="f">Amount received (₹)<input name="amount" inputMode="decimal" required defaultValue={ps.balance || ''} /></label>
              <label className="f">Date<input type="date" name="date" defaultValue={today()} /></label>
              <label className="f">Note <span className="opt">(optional)</span><input name="note" placeholder="UTR / reference" /></label>
              {issued.length > 0 && <label className="f full">Against invoice <span className="opt">(optional)</span><select name="invoiceId"><option value="">—</option>{issued.map(i => <option key={i.id} value={i.id}>{i.number} · {money(n(i.total))}</option>)}</select></label>}
              <FilePick name="proof" accept="image/*" label="Screenshot proof" />
              <div className="full"><button className="btn p">Save payment</button></div></ApiForm></details>
        </section>
        <section className="box"><div className="acts" style={{ justifyContent: 'space-between' }}><h2 style={{ margin: 0 }}>Invoices</h2><ApiButton url="/api/invoices" body={{ collabId: c.id }} className="btn s p">+ Create invoice</ApiButton></div>
          {c.invoices.length ? c.invoices.map(i => <Link key={i.id} href={`/dashboard/invoices/${i.id}`} className="row" style={{ textDecoration: 'none' }}><div className="t"><b>{i.number || 'Draft'}</b><small>{fmtDate(i.issueDate, env.tz)}</small></div><b className="nw">{money(n(i.total))}</b><span className={`tag t-${i.status.toLowerCase()}`}>{INV_ST[i.status]}</span></Link>)
            : <p className="muted small" style={{ marginTop: 10 }}>No invoice yet. Create one — the amount is filled in for you.</p>}
        </section>
        <section className="soft"><h2>Brand</h2><dl className="kv"><dt>Name</dt><dd>{b.name}</dd>{b.contact && <><dt>Contact</dt><dd>{b.contact}</dd></>}{b.phone && <><dt>Phone</dt><dd>{b.phone}</dd></>}{b.email && <><dt>Email</dt><dd>{b.email}</dd></>}{b.gstin && <><dt>GSTIN</dt><dd>{b.gstin}</dd></>}</dl></section>
      </div>
    </div>
  </>);
}

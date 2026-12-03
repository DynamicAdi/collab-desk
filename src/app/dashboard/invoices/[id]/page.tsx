import Link from 'next/link';
import { notFound } from 'next/navigation';
import { env } from '@/lib/env';
import { prisma, n } from '@/lib/prisma';
import { getBusiness } from '@/lib/data';
import { computeTotals, invoicePaid, type Item } from '@/lib/invoice';
import { money, fmtDate, isoDate, INV_ST, GST_STATES } from '@/lib/util';
import { ApiForm, ApiButton } from '@/components/Form';
import { InvoiceDraftWorkspace } from '@/components/InvoiceDraftWorkspace';
import { PaymentStatusTag } from '@/components/PayTag';

export default async function InvoicePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const inv = await prisma.invoice.findUnique({ where: { id }, include: { brand: true, collab: true, payments: { orderBy: { date: 'asc' } } } });
  if (!inv) notFound();
  const biz = await getBusiness(), paid = await invoicePaid(inv.id);
  const t = computeTotals(inv.items as Item[], n(inv.taxRate), biz, { gstin: inv.brand.gstin, state: inv.brand.state });
  const draft = inv.status === 'DRAFT';
  return (<>
    <div className="head"><div><Link href="/dashboard/invoices" className="small muted">← Invoices</Link><h1 style={{ marginTop: 6 }}>{inv.number || 'Draft invoice'}</h1>
      <p>{inv.brand.name}{inv.collab ? <> · <Link href={`/dashboard/collabs/${inv.collabId}`}>{inv.collab.name}</Link></> : null} · <span className={`tag t-${inv.status.toLowerCase()}`}>{INV_ST[inv.status]}</span></p></div><span className="sp" />
      <div className="acts"><a className="btn" href={`/api/invoices/${inv.id}/pdf?download=1`}>Download PDF</a></div></div>
    {!biz.legalName && <p className="note warn" style={{ marginBottom: 16 }}>Add your business name, address and GSTIN in <Link href="/dashboard/settings">Business &amp; team</Link> before issuing.</p>}
    {draft
      ? <InvoiceDraftWorkspace
          id={inv.id}
          number={inv.number}
          sac={biz.sac}
          intra={t.intra}
          registered={t.registered}
          placeOfSupply={GST_STATES[t.placeOfSupply] || t.placeOfSupply}
          seller={{ name: biz.legalName, address: biz.address, gstin: biz.gstin }}
          buyer={{ name: inv.brand.name, address: inv.brand.address, gstin: inv.brand.gstin }}
          initial={{ items: inv.items as Item[], taxRate: n(inv.taxRate), issueDate: isoDate(inv.issueDate), dueDate: isoDate(inv.dueDate), notes: inv.notes }}
        />
      : <div className="cols">
        <section className="box invoice-pdf-card">
          <div className="invoice-pdf-toolbar">
            <span>INVOICE PDF</span>
            <a className="btn s" href={`/api/invoices/${inv.id}/pdf`} target="_blank" rel="noreferrer">Open PDF</a>
          </div>
          <iframe key={inv.updatedAt.toISOString()} title="Invoice preview" src={`/api/invoices/${inv.id}/pdf`} className="invoice-pdf-frame" />
        </section>
        <div className="stackg">
          <section className="box"><h2>{inv.status === 'PAID' ? 'Paid ✓' : inv.status === 'CANCELLED' ? 'Cancelled' : `${money(Math.max(0, n(inv.total) - paid))} due`}</h2>
            <dl className="kv" style={{ marginBottom: 14 }}><dt>Total</dt><dd>{money(n(inv.total))}</dd><dt>Paid</dt><dd>{money(paid)}</dd><dt>Due date</dt><dd>{fmtDate(inv.dueDate, env.tz)}</dd><dt>Emailed</dt><dd>{inv.sentAt ? fmtDate(inv.sentAt, env.tz) : 'Not yet'}</dd></dl>
            {inv.status !== 'CANCELLED' && <ApiForm url={`/api/invoices/${inv.id}/send`} className="stackg" reset={false}>
              <label className="f">Email the PDF to<input name="to" type="email" defaultValue={inv.brand.email} required /></label>
              <div><button className="btn p">{inv.sentAt ? 'Send again' : 'Email invoice'}</button></div></ApiForm>}
            <div className="acts" style={{ marginTop: 16 }}>
              {inv.status === 'ISSUED' && <ApiButton url={`/api/invoices/${inv.id}`} method="PATCH" body={{ status: 'PAID' }} confirm={`Mark ${money(Math.max(0, n(inv.total) - paid))} as received?`} className="btn s ok">Received</ApiButton>}
              {inv.status !== 'CANCELLED' ? <ApiButton url={`/api/invoices/${inv.id}`} method="PATCH" body={{ status: 'CANCELLED' }} confirm="Cancel this invoice? The number stays used (GST rule) — create a new invoice if needed." className="btn s d">Cancel invoice</ApiButton>
                : <ApiButton url={`/api/invoices/${inv.id}`} method="PATCH" body={{ status: 'ISSUED' }}>Restore</ApiButton>}
            </div>
          </section>
          <section className="soft"><h2>Payments against this invoice</h2>
            {inv.payments.length ? inv.payments.map(p => <div className="row" key={p.id}><div className="t">{money(n(p.amount))}<small>{fmtDate(p.date, env.tz)}{p.note ? ` · ${p.note}` : ''}</small></div><PaymentStatusTag status={p.status} /></div>)
              : inv.status === 'PAID' ? <p className="small muted">This invoice is marked as received. Link it to a collaboration to keep a separate payment record.</p>
                : <p className="small muted">Add payments from the {inv.collab ? <Link href={`/dashboard/collabs/${inv.collabId}`}>collab page</Link> : 'collab page'} and pick this invoice — it turns Paid on its own when fully covered.</p>}
          </section>
        </div>
      </div>}
  </>);
}

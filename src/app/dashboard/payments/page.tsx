import { prisma } from '@/lib/prisma';
import { payStatus, stats } from '@/lib/data';
import { fmtDate, money } from '@/lib/util';
import { mediaPath } from '@/lib/uploads';
import { PaymentsLedger } from '@/components/PaymentsLedger';

export default async function Payments() {
  const [st, cs, payments] = await Promise.all([stats(),
    prisma.collab.findMany({ where: { status: { not: 'CANCELLED' } }, include: { brand: true, payments: true } }),
    prisma.payment.findMany({ include: { collab: { include: { brand: true } }, invoice: true }, orderBy: [{ date: 'desc' }, { createdAt: 'desc' }] }),
  ]);
  const outstanding = cs.map(c => {
    const p = payStatus(c, c.payments);
    return { c, p };
  }).filter(({ p }) => p.balance > 0)
    .sort((a, b) => b.p.days - a.p.days)
    .map(({ c, p }) => ({ id: c.id, brandName: c.brand.name, name: c.name, amount: money(p.amount), paid: money(p.paid), balance: money(p.balance), days: p.days }));
  const failed = payments.filter(payment => payment.status === 'FAILED').reduce((sum, payment) => sum + Number(payment.amount), 0);
  return (<>
    <div className="head"><div><h1>Payments</h1><p>Review incoming payments, uploaded proof and outstanding campaign balances.</p></div></div>
    <div className="nums"><div><span>Received</span><b>{money(st.received)}</b></div><div><span>Outstanding</span><b>{money(st.pending)}</b></div><div><span>Not received</span><b style={{ color: failed ? 'var(--bad)' : undefined }}>{money(failed)}</b></div><div><span>Proofs to check</span><b>{st.toCheck}</b></div></div>
    <PaymentsLedger
      initial={payments.map(payment => ({
        id: payment.id,
        amount: money(Number(payment.amount)),
        kind: payment.kind === 'ADVANCE' ? 'Advance' : payment.kind === 'FINAL' ? 'Final payment' : 'Other',
        date: fmtDate(payment.date),
        status: payment.status,
        note: payment.note,
        proofUrl: payment.proof ? mediaPath(payment.proof) : '',
        byBrand: payment.byBrand,
        brandName: payment.collab.brand.name,
        collabName: payment.collab.name,
        collabUrl: `/dashboard/collabs/${payment.collabId}`,
        invoiceNumber: payment.invoice?.number || '',
        invoiceUrl: payment.invoiceId ? `/dashboard/invoices/${payment.invoiceId}` : '',
      }))}
      outstanding={outstanding}
    />
  </>);
}

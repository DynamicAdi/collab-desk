import 'server-only';
import { prisma, n } from './prisma';

/** Marks a linked invoice PAID once confirmed payments cover it (and back to ISSUED if not). */
export async function syncInvoicePaid(invoiceId?: string | null) {
  if (!invoiceId) return;
  const inv = await prisma.invoice.findUnique({ where: { id: invoiceId }, include: { payments: { where: { status: 'CONFIRMED' } } } });
  if (!inv || inv.status === 'DRAFT' || inv.status === 'CANCELLED') return;
  const paid = inv.payments.reduce((s, p) => s + n(p.amount), 0);
  const full = paid >= n(inv.total) - 0.5;
  if (full && inv.status !== 'PAID') await prisma.invoice.update({ where: { id: inv.id }, data: { status: 'PAID', paidAt: new Date() } });
  if (!full && inv.status === 'PAID') await prisma.invoice.update({ where: { id: inv.id }, data: { status: 'ISSUED', paidAt: null } });
}

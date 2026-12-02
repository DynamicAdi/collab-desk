import { prisma, n, logActivity } from '@/lib/prisma';
import { handler, body, ApiError } from '@/lib/api';
import { getBusiness, today } from '@/lib/data';
import { cleanItems, recalc } from '@/lib/invoice';
import { str, num, dateOnly } from '@/lib/util';

// Draft: edit items/dates/tax/notes. Issued: { status: PAID | ISSUED | CANCELLED }
export const PATCH = handler<{ id: string }>(async (req, { params }) => {
  const inv = await prisma.invoice.findUniqueOrThrow({ where: { id: params.id } });
  const b = await body(req);
  if (b.has('status')) {
    const s = str(b.get('status'));
    if (inv.status === 'DRAFT') throw new ApiError(400, 'Issue the invoice first');
    if (!['ISSUED', 'PAID', 'CANCELLED'].includes(s)) throw new ApiError(400, 'Bad status');
    if (s === 'PAID' && inv.status === 'ISSUED') {
      await prisma.$transaction(async tx => {
        const claimed = await tx.invoice.updateMany({
          where: { id: inv.id, status: 'ISSUED' },
          data: { status: 'PAID', paidAt: new Date() },
        });
        if (!claimed.count) throw new ApiError(409, 'Invoice status changed. Refresh and try again.');
        if (inv.collabId) {
          const paid = await tx.payment.aggregate({ where: { invoiceId: inv.id, status: 'CONFIRMED' }, _sum: { amount: true } });
          const balance = Math.max(0, n(inv.total) - n(paid._sum.amount));
          if (balance > 0) {
            await tx.payment.create({ data: {
              collabId: inv.collabId,
              invoiceId: inv.id,
              kind: 'FINAL',
              amount: balance,
              date: dateOnly(today())!,
              note: 'Marked received from invoice',
            } });
          }
        }
      });
    } else {
      await prisma.invoice.update({ where: { id: inv.id }, data: { status: s as any, paidAt: s === 'PAID' ? new Date() : null } });
    }
    await logActivity(`Invoice ${inv.number} marked ${s.toLowerCase()}`);
    return { message: 'Updated' };
  }
  if (inv.status !== 'DRAFT') throw new ApiError(400, 'Issued invoices can’t be edited. Cancel it and create a new one.');
  const biz = await getBusiness(), data: Record<string, any> = {};
  if (b.has('items')) { const raw = b.get('items'); data.items = cleanItems(typeof raw === 'string' ? JSON.parse(raw) : raw, biz.sac); }
  if (b.has('issueDate')) data.issueDate = dateOnly(str(b.get('issueDate'), 10)) ?? inv.issueDate;
  if (b.has('dueDate')) data.dueDate = dateOnly(str(b.get('dueDate'), 10)) ?? inv.dueDate;
  if (b.has('taxRate')) data.taxRate = Math.min(28, num(b.get('taxRate')));
  if (b.has('notes')) data.notes = str(b.get('notes'), 1000);
  if (data.dueDate && data.issueDate && data.dueDate < data.issueDate) throw new ApiError(400, 'Due date can’t be before the invoice date');
  await prisma.invoice.update({ where: { id: inv.id }, data });
  await recalc(inv.id);
  return { message: 'Saved' };
});
export const DELETE = handler<{ id: string }>(async (_req, { params }) => {
  const inv = await prisma.invoice.findUniqueOrThrow({ where: { id: params.id } });
  if (inv.status !== 'DRAFT') throw new ApiError(400, 'Only drafts can be deleted. Mark issued invoices as Cancelled instead.');
  await prisma.invoice.delete({ where: { id: inv.id } });
  return { message: 'Deleted', redirect: '/dashboard/invoices' };
});

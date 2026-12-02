import { prisma, n, logActivity } from '@/lib/prisma';
import { handler, body, ApiError } from '@/lib/api';
import { getBusiness, today } from '@/lib/data';
import { recalc } from '@/lib/invoice';
import { str, dateOnly, addDays } from '@/lib/util';

// Create a draft. From a collab: one line for the amount not invoiced yet. Or for a brand: empty draft.
export const POST = handler(async req => {
  const b = await body(req), biz = await getBusiness();
  const collabId = str(b.get('collabId'), 40) || null;
  let brandId = str(b.get('brandId'), 40), items: any[] = [];
  if (collabId) {
    const c = await prisma.collab.findUnique({ where: { id: collabId }, include: { deliverables: true, invoices: { where: { status: { not: 'CANCELLED' } } } } });
    if (!c) throw new ApiError(404, 'Collab not found');
    brandId = c.brandId;
    const invoiced = c.invoices.reduce((s, i) => s + n(i.subtotal), 0);
    const left = Math.max(0, n(c.amount) - invoiced);
    const what = c.deliverables.map(d => d.title).join(', ');
    items = [{ desc: `${c.name}${what ? ' — ' + what : ''}`.slice(0, 300), sac: biz.sac, qty: 1, rate: left || n(c.amount) }];
  }
  if (!brandId || !(await prisma.brand.findUnique({ where: { id: brandId } }))) throw new ApiError(400, 'Pick a brand or collab');
  const t = today();
  const inv = await prisma.invoice.create({ data: { brandId, collabId, items, issueDate: dateOnly(t)!, dueDate: dateOnly(addDays(t, biz.paymentTermsDays || 15))!, taxRate: biz.gstin ? biz.taxRate : 0, notes: '' } });
  await recalc(inv.id);
  await logActivity('Invoice draft created');
  return { message: 'Draft created', id: inv.id, redirect: `/dashboard/invoices/${inv.id}` };
});

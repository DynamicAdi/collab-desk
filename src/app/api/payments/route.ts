import { prisma, logActivity } from '@/lib/prisma';
import { handler, body, ApiError } from '@/lib/api';
import { saveUpload } from '@/lib/uploads';
import { syncInvoicePaid } from '@/lib/payments';
import { today } from '@/lib/data';
import { str, num, dateOnly } from '@/lib/util';

export const POST = handler(async req => {
  const b = await body(req);
  const collab = await prisma.collab.findUnique({ where: { id: str(b.get('collabId'), 40) } });
  if (!collab) throw new ApiError(400, 'Pick a collab');
  const amount = num(b.get('amount')); if (!amount) throw new ApiError(400, 'Enter the amount received');
  const kind = (['ADVANCE', 'FINAL', 'OTHER'].includes(str(b.get('kind'))) ? str(b.get('kind')) : 'ADVANCE') as any;
  const invoiceId = str(b.get('invoiceId'), 40) || null;
  if (invoiceId && !(await prisma.invoice.findFirst({ where: { id: invoiceId, collabId: collab.id } }))) throw new ApiError(400, 'That invoice is not for this collab');
  const proof = await saveUpload(b.get('proof') as File, 'proofs', { maxPx: 1600 });
  await prisma.payment.create({ data: { collabId: collab.id, invoiceId, kind, amount, date: dateOnly(str(b.get('date'), 10)) || dateOnly(today())!, note: str(b.get('note'), 200), proof: proof?.file || '' } });
  await syncInvoicePaid(invoiceId);
  await logActivity(`${kind === 'FINAL' ? 'Final payment' : 'Advance'} of ₹${amount.toLocaleString('en-IN')} for ${collab.name}`);
  return { message: 'Payment saved' };
});

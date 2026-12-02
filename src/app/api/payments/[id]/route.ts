import { after } from 'next/server';
import { prisma, logActivity } from '@/lib/prisma';
import { handler, body, ApiError } from '@/lib/api';
import { deleteUpload } from '@/lib/uploads';
import { syncInvoicePaid } from '@/lib/payments';
import { notify, quietly } from '@/lib/notify';
import { str } from '@/lib/util';
import { PaymentStatus } from '@/generated/prisma/client';

// { action: "confirm" } — creator checked the brand's proof
export const PATCH = handler<{ id: string }>(async (req, { params }) => {
  const b = await body(req);
  const previous = await prisma.payment.findUniqueOrThrow({ where: { id: params.id }, include: { collab: true } });
  const requested = b.get('action') === 'confirm' ? 'CONFIRMED' : str(b.get('status'));
  const status = Object.values(PaymentStatus).find(value => value === requested);
  if (!status) throw new ApiError(400, 'Choose Received, Pending, or Not received');
  const p = status === previous.status
    ? previous
    : await prisma.payment.update({ where: { id: params.id }, data: { status }, include: { collab: true } });
  await syncInvoicePaid(p.invoiceId);
  if (p.status !== previous.status) await logActivity(`Payment marked ${status === 'CONFIRMED' ? 'received' : status === 'TO_CHECK' ? 'pending' : 'not received'} for ${p.collab.name}`);
  if (status === 'CONFIRMED' && previous.status !== 'CONFIRMED') after(() => quietly(notify.paymentConfirmed(p.id))); // email: brandTemplates.paymentConfirmed
  return { message: status === 'CONFIRMED' ? 'Marked as received' : status === 'TO_CHECK' ? 'Marked as pending' : 'Marked as not received' };
});
export const DELETE = handler<{ id: string }>(async (_req, { params }) => {
  const p = await prisma.payment.delete({ where: { id: params.id } });
  await deleteUpload(p.proof); await syncInvoicePaid(p.invoiceId);
  return { message: 'Removed' };
});

import { after } from 'next/server';
import { prisma, logActivity } from '@/lib/prisma';
import { publicHandler, body, clientIp, ApiError } from '@/lib/api';
import { limited } from '@/lib/auth';
import { saveUpload } from '@/lib/uploads';
import { today } from '@/lib/data';
import { env } from '@/lib/env';
import { notify, quietly } from '@/lib/notify';
import { str, num, dateOnly } from '@/lib/util';

// Brand uploads its own payment screenshot → status TO_CHECK until the creator confirms
export const POST = publicHandler<{ token: string }>(async (req, { params }) => {
  if (!env.brandRequests) throw new ApiError(404, 'Not available');
  if (limited('proof:' + clientIp(req), 10, 60 * 6e4)) throw new ApiError(429, 'Too many uploads. Please try again later.');
  const c = await prisma.collab.findUnique({ where: { trackToken: params.token } });
  if (!c) throw new ApiError(404, 'This link is not valid');
  const b = await body(req), amount = num(b.get('amount'));
  if (!amount) throw new ApiError(400, 'Enter the amount you paid');
  const proof = await saveUpload(b.get('proof') as File, 'proofs', { maxPx: 1600 });
  if (!proof) throw new ApiError(400, 'Attach the payment screenshot');
  const invoiceId = str(b.get('invoiceId'), 40) || null;
  const valid = invoiceId ? await prisma.invoice.findFirst({ where: { id: invoiceId, collabId: c.id } }) : null;
  const p = await prisma.payment.create({ data: { collabId: c.id, invoiceId: valid?.id || null, amount, kind: b.get('kind') === 'FINAL' ? 'FINAL' : 'ADVANCE', proof: proof.file, note: str(b.get('note'), 200), status: 'TO_CHECK', byBrand: true, date: dateOnly(today())! } });
  await logActivity(`Brand uploaded payment proof for ${c.name}`, 'brand');
  after(() => quietly(notify.brandUploadedProof(p.id)));
  return { ok: true, message: 'Sent. The creator will check it.' };
});

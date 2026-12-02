import { prisma, logActivity } from '@/lib/prisma';
import { handler, ApiError } from '@/lib/api';
import { deleteUpload } from '@/lib/uploads';
import { collabFields } from '@/lib/fields';
import { CO_ST } from '@/lib/util';

export const PATCH = handler<{ id: string }>(async (req, { params }) => {
  const d = await collabFields(req);
  if ('name' in d && !d.name) throw new ApiError(400, 'Collab name is needed');
  const c = await prisma.collab.update({ where: { id: params.id }, data: d });
  if (d.status) await logActivity(`${c.name} marked ${CO_ST[d.status].toLowerCase()}`);
  return { message: d.status && Object.keys(d).length === 1 ? 'Status updated' : 'Saved' };
});
export const DELETE = handler<{ id: string }>(async (_req, { params }) => {
  if (await prisma.invoice.count({ where: { collabId: params.id, status: { in: ['ISSUED', 'PAID'] } } })) throw new ApiError(409, 'This collab has issued invoices. Cancel them first or mark the collab Cancelled.');
  const pays = await prisma.payment.findMany({ where: { collabId: params.id }, select: { proof: true } });
  await prisma.invoice.deleteMany({ where: { collabId: params.id, status: 'DRAFT' } });
  await prisma.collab.delete({ where: { id: params.id } });
  for (const p of pays) await deleteUpload(p.proof);
  return { message: 'Deleted', redirect: '/dashboard/collabs' };
});

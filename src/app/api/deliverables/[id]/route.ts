import { after } from 'next/server';
import { prisma, logActivity } from '@/lib/prisma';
import { handler, ApiError } from '@/lib/api';
import { notify, quietly } from '@/lib/notify';
import { deliverableFields } from '@/lib/fields';

export const PATCH = handler<{ id: string }>(async (req, { params }) => {
  const d = await deliverableFields(req);
  const before = await prisma.deliverable.findUniqueOrThrow({ where: { id: params.id } });
  if ('collabId' in d && (!d.collabId || !(await prisma.collab.findUnique({ where: { id: d.collabId }, select: { id: true } })))) {
    throw new ApiError(400, 'Pick a valid collaboration');
  }
  const after_ = await prisma.deliverable.update({ where: { id: params.id }, data: d });
  if (d.status === 'LIVE' && before.status !== 'LIVE') {
    await logActivity(`${after_.title} is live`);
    after(() => quietly(notify.deliverableLive(after_.id))); // email: brandTemplates.deliverableLive
  }
  return { message: 'Updated' };
});
export const DELETE = handler<{ id: string }>(async (_req, { params }) => { await prisma.deliverable.delete({ where: { id: params.id } }); return { message: 'Deleted' }; });

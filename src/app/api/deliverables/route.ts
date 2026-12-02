import { prisma } from '@/lib/prisma';
import { handler, ApiError } from '@/lib/api';
import { deliverableFields } from '@/lib/fields';

export const POST = handler(async req => {
  const d = await deliverableFields(req);
  if (!d.title) throw new ApiError(400, 'Say what to post');
  if (!d.collabId || !(await prisma.collab.findUnique({ where: { id: d.collabId } }))) throw new ApiError(400, 'Pick a collab');
  await prisma.deliverable.create({ data: d as any });
  return { message: 'Added' };
});

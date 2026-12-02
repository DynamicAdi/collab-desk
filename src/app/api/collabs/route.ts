import { prisma } from '@/lib/prisma';
import { handler, ApiError } from '@/lib/api';
import { collabFields } from '@/lib/fields';
import { createCollab, today } from '@/lib/data';
import { dateOnly } from '@/lib/util';

export const POST = handler(async req => {
  const d = await collabFields(req);
  if (!d.name) throw new ApiError(400, 'Collab name is needed');
  if (!d.brandId || !(await prisma.brand.findUnique({ where: { id: d.brandId } }))) throw new ApiError(400, 'Pick a brand');
  const c = await createCollab({ brandId: d.brandId, name: d.name, date: d.date || dateOnly(today())!, brief: d.brief, status: d.status, amount: d.amount });
  return { message: 'Collab added', id: c.id, redirect: `/dashboard/collabs/${c.id}` };
});

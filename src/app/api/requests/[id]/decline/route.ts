import { after } from 'next/server';
import { prisma } from '@/lib/prisma';
import { handler, ApiError } from '@/lib/api';
import { notify, quietly } from '@/lib/notify';

export const POST = handler<{ id: string }>(async (_req, { params }) => {
  const u = await prisma.collabRequest.updateMany({ where: { id: params.id, status: 'NEW' }, data: { status: 'DECLINED' } });
  if (!u.count) throw new ApiError(409, 'Already handled');
  after(() => quietly(notify.requestDeclined(params.id))); // email: brandTemplates.requestDeclined
  return { message: 'Declined' };
});

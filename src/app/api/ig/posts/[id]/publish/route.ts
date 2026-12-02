import { prisma } from '@/lib/prisma';
import { handler, ApiError } from '@/lib/api';
import { tick } from '@/lib/scheduler';

export const POST = handler<{ id: string }>(async (_req, { params }) => {
  const u = await prisma.igPost.updateMany({ where: { id: params.id, status: { in: ['SCHEDULED', 'FAILED'] } }, data: { scheduledAt: new Date(), status: 'SCHEDULED', error: null, attempts: 0, containerId: null } });
  if (!u.count) throw new ApiError(409, 'This post can’t be posted now');
  tick().catch(() => {});
  return { message: 'Posting now — refresh in a minute' };
});

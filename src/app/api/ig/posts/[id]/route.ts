import { prisma } from '@/lib/prisma';
import { handler, body, ApiError } from '@/lib/api';
import { deleteUpload } from '@/lib/uploads';
import { env } from '@/lib/env';
import { str, localToUtc } from '@/lib/util';

export const PATCH = handler<{ id: string }>(async (req, { params }) => {
  const b = await body(req);
  const when = localToUtc(str(b.get('at')), env.tz);
  if (!when || Date.parse(when) < Date.now() - 6e4) throw new ApiError(400, 'Pick a future time');
  const u = await prisma.igPost.updateMany({ where: { id: params.id, status: { in: ['SCHEDULED', 'FAILED'] } }, data: { scheduledAt: new Date(when), caption: str(b.get('caption'), 2200), status: 'SCHEDULED', error: null, attempts: 0, containerId: null } });
  if (!u.count) throw new ApiError(409, 'This post can’t be changed now');
  return { message: 'Updated' };
});
export const DELETE = handler<{ id: string }>(async (_req, { params }) => {
  const p = await prisma.igPost.findUniqueOrThrow({ where: { id: params.id } });
  if (p.status === 'PROCESSING') throw new ApiError(409, 'It is being posted right now');
  await prisma.igPost.delete({ where: { id: p.id } });
  if (p.status !== 'PUBLISHED') for (const m of p.media) await deleteUpload(m);
  return { message: 'Removed' };
});

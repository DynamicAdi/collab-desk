import { prisma } from '@/lib/prisma';
import { handler, body, ApiError } from '@/lib/api';
import { str, dateOnly } from '@/lib/util';

export const POST = handler<{ id: string }>(async (req, { params }) => {
  const b = await body(req);
  const rawType = str(b.get('type')) || 'NOTE';
  const text = str(b.get('text'), 3000);
  const followUpDate = str(b.get('followUpAt'), 10);
  if (!['NOTE', 'FOLLOW_UP'].includes(rawType)) throw new ApiError(400, 'Choose a note or follow-up');
  if (!text) throw new ApiError(400, 'Write a note before saving');
  const type: 'NOTE' | 'FOLLOW_UP' = rawType === 'FOLLOW_UP' ? 'FOLLOW_UP' : 'NOTE';
  const followUpAt = followUpDate ? dateOnly(followUpDate) : null;
  if (followUpDate && !followUpAt) throw new ApiError(400, 'Enter a valid follow-up date');
  await prisma.deliverable.findUniqueOrThrow({ where: { id: params.id }, select: { id: true } });
  const note = await prisma.deliverableNote.create({
    data: { deliverableId: params.id, type, text, followUpAt },
  });
  return { message: type === 'FOLLOW_UP' ? 'Follow-up saved' : 'Note saved', note };
});

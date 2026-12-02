import { prisma } from '@/lib/prisma';
import { handler } from '@/lib/api';
import { commentRuleFields } from '@/lib/ig-fields';

export const PATCH = handler<{ id: string }>(async (req, { params }) => {
  if (req.nextUrl.searchParams.get('toggle')) { const r = await prisma.commentRule.findUniqueOrThrow({ where: { id: params.id } }); await prisma.commentRule.update({ where: { id: r.id }, data: { active: !r.active } }); return { message: r.active ? 'Paused' : 'Turned on' }; }
  await prisma.commentRule.update({ where: { id: params.id }, data: await commentRuleFields(req) }); return { message: 'Rule saved' };
});
export const DELETE = handler<{ id: string }>(async (_req, { params }) => { await prisma.commentRule.delete({ where: { id: params.id } }); return { message: 'Deleted' }; });

import { prisma } from '@/lib/prisma';
import { handler } from '@/lib/api';
import { dmRuleFields } from '@/lib/ig-fields';

export const PATCH = handler<{ id: string }>(async (req, { params }) => {
  if (req.nextUrl.searchParams.get('toggle')) { const r = await prisma.dmRule.findUniqueOrThrow({ where: { id: params.id } }); await prisma.dmRule.update({ where: { id: r.id }, data: { active: !r.active } }); return { message: r.active ? 'Paused' : 'Turned on' }; }
  await prisma.dmRule.update({ where: { id: params.id }, data: await dmRuleFields(req) }); return { message: 'Saved' };
});
export const DELETE = handler<{ id: string }>(async (_req, { params }) => { await prisma.dmRule.delete({ where: { id: params.id } }); return { message: 'Deleted' }; });

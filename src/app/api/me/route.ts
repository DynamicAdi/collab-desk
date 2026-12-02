import { prisma } from '@/lib/prisma';
import { handler, body } from '@/lib/api';
import { str } from '@/lib/util';

// Own account: name + email notifications on/off
export const PATCH = handler(async (req, { user }) => {
  const b = await body(req), data: Record<string, any> = {};
  if (b.has('notify')) data.notify = b.get('notify') === 'on';
  if (b.has('name') && str(b.get('name'), 80)) data.name = str(b.get('name'), 80);
  await prisma.user.update({ where: { id: user.id }, data });
  return { message: 'Saved' };
});

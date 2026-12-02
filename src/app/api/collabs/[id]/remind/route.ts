import { handler } from '@/lib/api';
import { notify } from '@/lib/notify';
import { logActivity, prisma } from '@/lib/prisma';

// Email the brand a payment reminder (template: brandTemplates.paymentReminder)
export const POST = handler<{ id: string }>(async (_req, { params }) => {
  const r = await notify.paymentReminder(params.id);
  if (r.status === 'failed') throw new Error('Email failed: ' + (r as any).error);
  const c = await prisma.collab.findUnique({ where: { id: params.id }, select: { name: true } });
  await logActivity(`Payment reminder sent for ${c?.name}`);
  return { message: 'Reminder sent ✓' };
});

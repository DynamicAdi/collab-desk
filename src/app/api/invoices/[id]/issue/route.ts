import { handler } from '@/lib/api';
import { issueInvoice } from '@/lib/invoice';
import { logActivity } from '@/lib/prisma';

export const POST = handler<{ id: string }>(async (_req, { params }) => {
  const inv = await issueInvoice(params.id);
  await logActivity(`Invoice ${inv.number} issued`);
  return { message: `Issued as ${inv.number}` };
});

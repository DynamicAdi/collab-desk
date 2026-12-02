import { handler, body } from '@/lib/api';
import { notify } from '@/lib/notify';
import { logActivity, prisma } from '@/lib/prisma';
import { str } from '@/lib/util';

// Emails the PDF to the brand (template: brandTemplates.invoiceIssued)
export const POST = handler<{ id: string }>(async (req, { params }) => {
  const b = await body(req);
  await notify.invoiceSend(params.id, str(b.get('to'), 200) || undefined);
  const inv = await prisma.invoice.findUnique({ where: { id: params.id }, select: { number: true } });
  await logActivity(`Invoice ${inv?.number} emailed`);
  return { message: 'Invoice emailed ✓' };
});

import { prisma } from '@/lib/prisma';
import { publicHandler, ApiError } from '@/lib/api';
import { invoicePdf } from '@/lib/invoice';

// Brand downloads its issued invoice PDF from the tracking page
export const GET = publicHandler<{ token: string; id: string }>(async (_req, { params }) => {
  const inv = await prisma.invoice.findFirst({ where: { id: params.id, status: { in: ['ISSUED', 'PAID'] }, collab: { trackToken: params.token } } });
  if (!inv) throw new ApiError(404, 'Not found');
  const pdf = await invoicePdf(inv.id);
  return new Response(new Uint8Array(pdf), { headers: { 'Content-Type': 'application/pdf', 'Content-Disposition': `inline; filename="${inv.number!.replace(/\//g, '-')}.pdf"` } });
});

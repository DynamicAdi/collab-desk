import { handler } from '@/lib/api';
import { invoicePdf } from '@/lib/invoice';
import { prisma } from '@/lib/prisma';

export const GET = handler<{ id: string }>(async (req, { params }) => {
  const inv = await prisma.invoice.findUniqueOrThrow({ where: { id: params.id }, select: { number: true } });
  const pdf = await invoicePdf(params.id);
  const name = (inv.number || 'invoice-draft').replace(/\//g, '-') + '.pdf';
  const disp = req.nextUrl.searchParams.get('download') ? 'attachment' : 'inline';
  return new Response(new Uint8Array(pdf), { headers: { 'Content-Type': 'application/pdf', 'Content-Disposition': `${disp}; filename="${name}"`, 'Cache-Control': 'private, no-store' } });
});

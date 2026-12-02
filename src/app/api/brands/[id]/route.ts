import { prisma } from '@/lib/prisma';
import { handler, ApiError } from '@/lib/api';
import { brandFields } from '@/lib/fields';

export const PATCH = handler<{ id: string }>(async (req, { params }) => {
  const d = await brandFields(req);
  if (!d.name) throw new ApiError(400, 'Brand name is needed');
  if (d.gstin && !/^\d{2}[A-Z0-9]{13}$/.test(d.gstin)) throw new ApiError(400, 'GSTIN should be 15 characters');
  await prisma.brand.update({ where: { id: params.id }, data: d });
  return { message: 'Saved' };
});
export const DELETE = handler<{ id: string }>(async (_req, { params }) => {
  if (await prisma.invoice.count({ where: { brandId: params.id, status: { not: 'DRAFT' } } })) throw new ApiError(409, 'This brand has issued invoices — keep it for your records');
  await prisma.invoice.deleteMany({ where: { brandId: params.id, status: 'DRAFT' } });
  await prisma.brand.delete({ where: { id: params.id } });
  return { message: 'Deleted', redirect: '/dashboard/brands' };
});

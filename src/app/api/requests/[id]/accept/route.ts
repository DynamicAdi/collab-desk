import { after } from 'next/server';
import { prisma } from '@/lib/prisma';
import { handler, ApiError } from '@/lib/api';
import { createBrand, createCollab, today } from '@/lib/data';
import { dateOnly } from '@/lib/util';
import { notify, quietly } from '@/lib/notify';

export const POST = handler<{ id: string }>(async (_req, { params }) => {
  const r = await prisma.collabRequest.findUnique({ where: { id: params.id } });
  if (!r) throw new ApiError(404, 'Request not found');
  if (r.status !== 'NEW') throw new ApiError(409, 'Already handled');
  const br = r.brand as any, co = r.collab as any;
  const existing = await prisma.brand.findFirst({ where: { OR: [...(br.email ? [{ email: br.email }] : []), { name: { equals: br.name, mode: 'insensitive' as const } }] } });
  const brand = existing || (await createBrand({ name: br.name, contact: br.contact, email: br.email, phone: br.phone, gstin: br.gstin, details: br.details }, 'BRAND'));
  const brief = [co.brief, co.deliverables && 'Deliverables: ' + co.deliverables].filter(Boolean).join('\n\n');
  const c = await createCollab({ brandId: brand.id, name: co.name, date: dateOnly(co.date) || dateOnly(today())!, brief, amount: +co.budget || 0 }, 'BRAND', r.token);
  await prisma.collabRequest.update({ where: { id: r.id }, data: { status: 'ACCEPTED', collabId: c.id } });
  after(() => quietly(notify.requestAccepted(r.id))); // email: brandTemplates.requestAccepted
  return { message: 'Accepted', redirect: `/dashboard/collabs/${c.id}` };
});

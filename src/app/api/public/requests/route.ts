import { after } from 'next/server';
import { prisma, logActivity } from '@/lib/prisma';
import { publicHandler, body, clientIp, ApiError } from '@/lib/api';
import { limited } from '@/lib/auth';
import { token } from '@/lib/data';
import { env } from '@/lib/env';
import { notify, quietly } from '@/lib/notify';
import { str, num } from '@/lib/util';

// Brand fills "Start a collab" → emails: brandTemplates.requestReceived + creatorTemplates.newRequest
export const POST = publicHandler(async req => {
  if (!env.brandRequests) throw new ApiError(404, 'Not available');
  if (limited('req:' + clientIp(req), 5, 60 * 6e4)) throw new ApiError(429, 'Too many requests. Please try again later.');
  const b = await body(req), s = (k: string, m = 500) => str(b.get(k), m);
  if (s('website')) return { ok: true }; // honeypot
  const brand = { name: s('b_name', 120), contact: s('b_contact', 80), phone: s('b_phone', 30), email: s('b_email', 120).toLowerCase(), gstin: s('b_gstin', 15).toUpperCase(), details: s('b_details', 1000) };
  const collab = { name: s('c_name', 160), date: s('c_date', 10), budget: num(b.get('c_budget')), deliverables: s('c_deliverables', 500), brief: s('c_brief', 3000) };
  if (!brand.name || !collab.name) throw new ApiError(400, 'Brand name and collab name are needed');
  if (!brand.email && !brand.phone) throw new ApiError(400, 'Add an email or phone so the creator can reach you');
  const r = await prisma.collabRequest.create({ data: { token: token(), brand, collab } });
  await logActivity(`${brand.name} sent a collab request`, 'brand');
  after(() => quietly(notify.requestCreated(r.id)));
  return { ok: true, token: r.token, trackUrl: `${env.appUrl}/t/${r.token}` };
});

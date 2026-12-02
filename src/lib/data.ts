import 'server-only';
import crypto from 'node:crypto';
import { prisma, n, getSetting, setSetting, logActivity } from './prisma';
import { env } from './env';
import { addDays, daysBetween, todayIn, isoDate } from './util';
import type { Prisma } from '@/generated/prisma/client';

export const token = () => crypto.randomBytes(18).toString('base64url');
export const today = () => todayIn(env.tz);

// ---------- profile ----------
export type Social = { platform: string; url: string; followers: number };
export type Highlight = { title: string; url: string; platform: string; views: number; likes: number; comments: number; shares: number };
export type Profile = { name: string; handle: string; category: string; city: string; bio: string; photo: string; whatsapp: string; email: string; accent: string; socials: Social[]; highlights: Highlight[]; visits: number };
const DEFAULT_PROFILE: Profile = { name: 'Your name', handle: '', category: '', city: '', bio: '', photo: '', whatsapp: '', email: '', accent: '#111111', socials: [], highlights: [], visits: 0 };
export const getProfile = () => getSetting<Profile>('profile', DEFAULT_PROFILE);
export const saveProfile = async (p: Partial<Profile>) => setSetting('profile', { ...(await getProfile()), ...p });
export async function getPublicProfileUrl() {
  const owner = await prisma.user.findFirst({
    where: { role: 'OWNER', active: true, username: { not: null } },
    select: { username: true },
    orderBy: { createdAt: 'asc' },
  });
  return owner?.username ? `${env.appUrl.replace(/\/$/, '')}/${owner.username}` : null;
}
export async function countVisit() { const p = await getProfile(); await saveProfile({ visits: (p.visits || 0) + 1 }); }

// ---------- business details (used on invoices) ----------
export type Business = { legalName: string; gstin: string; pan: string; address: string; stateCode: string; email: string; phone: string; bankName: string; bankAccount: string; ifsc: string; upi: string; invoicePrefix: string; sac: string; taxRate: number; paymentTermsDays: number; terms: string; counters: Record<string, number> };
const DEFAULT_BUSINESS: Business = { legalName: '', gstin: '', pan: '', address: '', stateCode: '33', email: '', phone: '', bankName: '', bankAccount: '', ifsc: '', upi: '', invoicePrefix: 'INV', sac: '998361', taxRate: 18, paymentTermsDays: 15, terms: 'Payment due within the due date. Thank you for the collab!', counters: {} };
export const getBusiness = () => getSetting<Business>('business', DEFAULT_BUSINESS);
export const saveBusiness = async (b: Partial<Business>) => setSetting('business', { ...(await getBusiness()), ...b });

// ---------- payment status (automatic) ----------
type PayLike = { collabId: string; amount: unknown; status: string; proof: string };
type CollabLike = { id: string; amount: unknown; status: string; date: Date };
export type PayState = { amount: number; paid: number; balance: number; toCheck: number; days: number; proofs: number; state: 'pending' | 'advance' | 'completed' | 'cancelled' };
export function payStatus(c: CollabLike, pays: PayLike[]): PayState {
  const mine = pays.filter(p => p.collabId === c.id);
  const paid = mine.filter(p => p.status === 'CONFIRMED').reduce((s, p) => s + n(p.amount), 0);
  const amount = n(c.amount);
  const state = c.status === 'CANCELLED' ? 'cancelled' : amount > 0 && paid >= amount - 0.5 ? 'completed' : paid > 0 ? 'advance' : 'pending';
  return { amount, paid, balance: Math.max(0, amount - paid), toCheck: mine.filter(p => p.status === 'TO_CHECK').length, days: daysBetween(isoDate(c.date), today()), proofs: mine.filter(p => p.proof).length, state };
}

export const listCollabs = (where: Prisma.CollabWhereInput = {}) => prisma.collab.findMany({ where, include: { brand: { select: { name: true } } }, orderBy: [{ date: 'desc' }, { createdAt: 'desc' }] });

export async function stats() {
  const [cs, ps, p, newRequests, toCheck, dueSoon] = await Promise.all([
    prisma.collab.findMany({ select: { id: true, amount: true, status: true, date: true } }),
    prisma.payment.findMany({ select: { collabId: true, amount: true, status: true, proof: true } }),
    getProfile(),
    env.brandRequests ? prisma.collabRequest.count({ where: { status: 'NEW' } }) : 0,
    prisma.payment.count({ where: { status: 'TO_CHECK' } }),
    prisma.deliverable.count({ where: { status: { in: ['PENDING', 'IN_PROGRESS'] }, dueDate: { lte: new Date(addDays(today(), 7) + 'T00:00:00Z') } } }),
  ]);
  let received = 0, pending = 0, oldest = 0;
  for (const c of cs) { const s = payStatus(c, ps); if (s.state === 'cancelled') continue; received += s.paid; if (s.state !== 'completed') { pending += s.balance; if (s.balance > 0) oldest = Math.max(oldest, s.days); } }
  return { received, pending, oldestDays: oldest, active: cs.filter(c => c.status === 'IN_PROGRESS').length, followers: p.socials.reduce((s, x) => s + (+x.followers || 0), 0), visits: p.visits || 0, newRequests, toCheck, dueSoon };
}

// ---------- shared writes ----------
export async function createBrand(b: { name: string; contact?: string; email?: string; phone?: string; gstin?: string; address?: string; state?: string; details?: string }, source: 'CREATOR' | 'BRAND' = 'CREATOR') {
  if (!b.name) throw new Error('Brand name is needed');
  const brand = await prisma.brand.create({ data: { ...b, source } });
  await logActivity(`Added brand ${b.name}`, source === 'BRAND' ? 'brand' : 'creator');
  return brand;
}
export async function createCollab(c: { brandId: string; name: string; date: Date; brief?: string; status?: any; amount?: number }, source: 'CREATOR' | 'BRAND' = 'CREATOR', trackToken = token()) {
  if (!c.name) throw new Error('Collab name is needed');
  const collab = await prisma.collab.create({ data: { ...c, trackToken, source } });
  await logActivity(`New collab: ${c.name}`);
  return collab;
}

export async function trackData(t: string) {
  const c = await prisma.collab.findUnique({ where: { trackToken: t }, include: { brand: true, deliverables: { orderBy: { dueDate: 'asc' } }, payments: { orderBy: { date: 'asc' } }, invoices: { where: { status: { in: ['ISSUED', 'PAID'] } }, orderBy: { issueDate: 'asc' } } } });
  if (!c) {
    const r = await prisma.collabRequest.findUnique({ where: { token: t } });
    if (!r) return null;
    return { waiting: r.status, request: { ...(r.collab as any), brand: (r.brand as any).name as string } };
  }
  return { collab: c, pay: payStatus(c, c.payments) };
}

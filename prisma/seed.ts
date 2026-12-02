/**
 * `npm run db:seed` — creates the first OWNER login from .env (if no users exist).
 * Set SEED_DEMO=1 to also add sample brands, collabs, payments and an invoice draft.
 */
import 'dotenv/config';
import crypto from 'node:crypto';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../src/generated/prisma/client';

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }) });
const hash = (pw: string) => { const s = crypto.randomBytes(16); return `scrypt$${s.toString('base64')}$${crypto.scryptSync(pw, s, 64).toString('base64')}`; };
const tok = () => crypto.randomBytes(18).toString('base64url');
const day = (n: number) => new Date(new Date().toISOString().slice(0, 10) + 'T00:00:00Z').getTime() + n * 864e5;
const d = (n: number) => new Date(day(n));

async function main() {
  if (!(await prisma.user.count())) {
    const email = process.env.OWNER_EMAIL, pw = process.env.OWNER_PASSWORD;
    if (!email || !pw) throw new Error('Set OWNER_EMAIL and OWNER_PASSWORD in .env');
    await prisma.user.create({ data: { email: email.toLowerCase(), name: process.env.OWNER_NAME || 'Owner', passwordHash: hash(pw), role: 'OWNER' } });
    console.log(`✓ Owner login created: ${email}`);
  } else console.log('• Users already exist — skipped owner');

  if (process.env.SEED_DEMO !== '1' || (await prisma.brand.count())) return;
  await prisma.setting.upsert({ where: { key: 'profile' }, update: {}, create: { key: 'profile', value: {
    name: process.env.OWNER_NAME || 'Aarav Menon', handle: '@aaravmakes', category: 'Tech & gadgets', city: 'Chennai', bio: 'Honest gadget reviews in Tamil and English.', photo: '', whatsapp: '919840012345', email: 'hello@aaravmakes.in', accent: '#111111', visits: 37,
    socials: [{ platform: 'Instagram', url: 'https://instagram.com/aaravmakes', followers: 184000 }, { platform: 'YouTube', url: 'https://youtube.com/@aaravmakes', followers: 412000 }],
    highlights: [{ title: '₹999 vs ₹25,000 earbuds', url: 'https://youtube.com/watch?v=demo1', platform: 'YouTube', views: 2100000, likes: 96000, comments: 4100, shares: 12000 }] } } });
  await prisma.setting.upsert({ where: { key: 'business' }, update: {}, create: { key: 'business', value: {
    legalName: 'Aarav Menon Studios', gstin: '33ABCDE1234F1Z5', pan: 'ABCDE1234F', address: '12, 3rd Cross St, Adyar, Chennai 600020', stateCode: '33', email: 'hello@aaravmakes.in', phone: '+91 98400 12345',
    bankName: 'ICICI Bank', bankAccount: '001122334455', ifsc: 'ICIC0000123', upi: 'aaravmakes@okicici', invoicePrefix: 'AM', sac: '998361', taxRate: 18, paymentTermsDays: 15, terms: 'Payment due within 15 days. Thank you for the collab!', counters: {} } } });
  const voltix = await prisma.brand.create({ data: { name: 'Voltix Audio', contact: 'Kiran Rao', email: 'kiran@voltix.example', phone: '9845011111', gstin: '29AAACV1234K1Z2', address: '4th Floor, MG Road, Bengaluru 560001', details: 'Audio brand.' } });
  const brew = await prisma.brand.create({ data: { name: 'Brewhouse Coffee', contact: 'Meera S', email: 'meera@brewhouse.example', phone: '9884022222', gstin: '33AAFCB5678M1Z1', address: 'T. Nagar, Chennai 600017' } });
  const c1 = await prisma.collab.create({ data: { brandId: voltix.id, name: 'Earbuds V3 launch', date: d(-21), brief: '1 YouTube review + 2 reels.\nKey message: 40h battery.', amount: 81000, trackToken: tok() } });
  const c2 = await prisma.collab.create({ data: { brandId: brew.id, name: 'Monsoon menu', date: d(-12), brief: 'Cafe reel + 5 stories.', amount: 30000, trackToken: tok() } });
  await prisma.deliverable.createMany({ data: [
    { collabId: c1.id, title: 'Review video', platform: 'YouTube', dueDate: d(-8), status: 'LIVE', link: 'https://youtube.com/watch?v=demo' },
    { collabId: c1.id, title: 'Reel: unboxing in 30s', platform: 'Instagram', dueDate: d(3), status: 'SENT' },
    { collabId: c2.id, title: 'Cafe visit reel', platform: 'Instagram', dueDate: d(2), status: 'PENDING' } ] });
  await prisma.payment.create({ data: { collabId: c1.id, kind: 'ADVANCE', amount: 40000, date: d(-20), note: 'UTR 4471 9023' } });
  await prisma.invoice.create({ data: { brandId: brew.id, collabId: c2.id, issueDate: d(0), dueDate: d(15), taxRate: 18, items: [{ desc: 'Instagram reel — Monsoon menu', sac: '998361', qty: 1, rate: 30000 }], subtotal: 30000, cgst: 2700, sgst: 2700, total: 35400, placeOfSupply: '33' } });
  await prisma.activity.create({ data: { who: 'system', text: 'Sample data loaded' } });
  console.log('✓ Demo data added');
}
main().then(() => prisma.$disconnect()).catch(async e => { console.error(e); await prisma.$disconnect(); process.exit(1); });

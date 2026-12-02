import 'server-only';
import { prisma, n } from './prisma';
import { env } from './env';
import { getProfile, getBusiness, payStatus } from './data';
import { sendMail, type Attachment } from './mail/mailer';
import { brandTemplates as B, creatorTemplates as C, teamTemplates as T, type Mail } from './mail/templates';
import { fmtDate, isoDate } from './util';
import { invoicePdf } from './invoice';

/**
 * Who gets which email, for each action. Templates are in lib/mail/templates.ts.
 * Call these after the action succeeds (route handlers use `after()` so the response isn't delayed).
 */
const base = async () => { const p = await getProfile(); return { creator: p.name, accent: p.accent }; };
const trackUrl = (t: string) => `${env.appUrl}/t/${t}`;
const dash = (p: string) => `${env.appUrl}/dashboard${p}`;

/** Team = OWNER + MANAGER users who are active and have notifications on */
async function toTeam(template: string, m: Mail) {
  const users = await prisma.user.findMany({ where: { active: true, notify: true }, select: { email: true } });
  return sendMail(users.map(u => u.email), template, m);
}
const toBrand = (email: string, template: string, m: Mail, att: Attachment[] = []) => sendMail(email, template, m, att);

export const notify = {
  // ── brand self-serve (full edition) ──
  async requestCreated(requestId: string) {
    const r = await prisma.collabRequest.findUniqueOrThrow({ where: { id: requestId } });
    const br = r.brand as any, co = r.collab as any, b = await base();
    await toBrand(br.email, 'brand.requestReceived', B.requestReceived({ ...b, contact: br.contact, collab: co.name, trackUrl: trackUrl(r.token) }));
    await toTeam('creator.newRequest', C.newRequest({ ...b, brand: br.name, collab: co.name, budget: +co.budget || 0, contact: [br.contact, br.phone, br.email].filter(Boolean).join(' · '), url: dash('/requests') }));
  },
  async requestAccepted(requestId: string) {
    const r = await prisma.collabRequest.findUniqueOrThrow({ where: { id: requestId } });
    const br = r.brand as any;
    await toBrand(br.email, 'brand.requestAccepted', B.requestAccepted({ ...(await base()), contact: br.contact, collab: (r.collab as any).name, trackUrl: trackUrl(r.token) }));
  },
  async requestDeclined(requestId: string) {
    const r = await prisma.collabRequest.findUniqueOrThrow({ where: { id: requestId } });
    const br = r.brand as any;
    await toBrand(br.email, 'brand.requestDeclined', B.requestDeclined({ ...(await base()), contact: br.contact, collab: (r.collab as any).name }));
  },

  // ── deliverables ──
  async deliverableLive(deliverableId: string) {
    const d = await prisma.deliverable.findUniqueOrThrow({ where: { id: deliverableId }, include: { collab: { include: { brand: true } } } });
    await toBrand(d.collab.brand.email, 'brand.deliverableLive', B.deliverableLive({ ...(await base()), collab: d.collab.name, title: d.title, platform: d.platform, link: d.link, trackUrl: trackUrl(d.collab.trackToken) }));
  },

  // ── payments ──
  async brandUploadedProof(paymentId: string) {
    const p = await prisma.payment.findUniqueOrThrow({ where: { id: paymentId }, include: { collab: { include: { brand: true } } } });
    const b = await base();
    await toBrand(p.collab.brand.email, 'brand.proofReceived', B.proofReceived({ ...b, collab: p.collab.name, amount: n(p.amount), trackUrl: trackUrl(p.collab.trackToken) }));
    await toTeam('creator.proofUploaded', C.proofUploaded({ ...b, brand: p.collab.brand.name, collab: p.collab.name, amount: n(p.amount), url: dash(`/collabs/${p.collabId}`) }));
  },
  async paymentConfirmed(paymentId: string) {
    const p = await prisma.payment.findUniqueOrThrow({ where: { id: paymentId }, include: { collab: { include: { brand: true, payments: true } } } });
    const s = payStatus(p.collab, p.collab.payments);
    await toBrand(p.collab.brand.email, 'brand.paymentConfirmed', B.paymentConfirmed({ ...(await base()), collab: p.collab.name, amount: n(p.amount), balance: s.balance, trackUrl: trackUrl(p.collab.trackToken) }));
  },
  async paymentReminder(collabId: string) {
    const c = await prisma.collab.findUniqueOrThrow({ where: { id: collabId }, include: { brand: true, payments: true, invoices: { where: { status: 'ISSUED' }, orderBy: { issueDate: 'desc' }, take: 1 } } });
    const s = payStatus(c, c.payments), inv = c.invoices[0];
    // with an issued invoice, chase the invoice amount (incl. GST); otherwise the collab balance
    const balance = inv ? Math.max(0, n(inv.total) - c.payments.filter(p => p.invoiceId === inv.id && p.status === 'CONFIRMED').reduce((a, p) => a + n(p.amount), 0)) : s.balance;
    if (!c.brand.email) throw new Error('This brand has no email');
    if (balance <= 0) throw new Error('Nothing is pending');
    return toBrand(c.brand.email, 'brand.paymentReminder', B.paymentReminder({ ...(await base()), contact: c.brand.contact, collab: c.name, balance, days: s.days, invoice: inv?.number || undefined, trackUrl: trackUrl(c.trackToken) }));
  },
  /** Daily: team digest of payments pending > 15 days */
  async overdueDigest() {
    const cs = await prisma.collab.findMany({ where: { status: { not: 'CANCELLED' } }, include: { brand: true, payments: true } });
    const items = cs.map(c => ({ c, s: payStatus(c, c.payments) })).filter(x => x.s.balance > 0 && x.s.days > 15).sort((a, b) => b.s.days - a.s.days)
      .map(x => ({ brand: x.c.brand.name, collab: x.c.name, balance: x.s.balance, days: x.s.days }));
    if (items.length) await toTeam('creator.overdueDigest', C.overdueDigest({ items, url: dash('/payments?s=pending') }));
    return items.length;
  },

  // ── invoices ──
  async invoiceSend(invoiceId: string, to?: string) {
    const inv = await prisma.invoice.findUniqueOrThrow({ where: { id: invoiceId }, include: { brand: true, collab: true } });
    if (inv.status === 'DRAFT') throw new Error('Issue the invoice before sending it');
    const email = to || inv.brand.email; if (!email) throw new Error('Add the brand’s email first');
    const biz = await getBusiness();
    const pdf = await invoicePdf(inv.id);
    const r = await toBrand(email, 'brand.invoiceIssued', B.invoiceIssued({ ...(await base()), number: inv.number!, total: n(inv.total), dueDate: fmtDate(isoDate(inv.dueDate), env.tz), collab: inv.collab?.name || '', bank: [biz.bankName, biz.bankAccount, biz.ifsc && 'IFSC ' + biz.ifsc].filter(Boolean).join(' · '), upi: biz.upi, trackUrl: inv.collab ? trackUrl(inv.collab.trackToken) : undefined }),
      [{ filename: `${inv.number!.replace(/\//g, '-')}.pdf`, content: pdf, contentType: 'application/pdf' }]);
    if (r.status === 'failed') throw new Error('Email failed: ' + r.error);
    await prisma.invoice.update({ where: { id: inv.id }, data: { sentAt: new Date() } });
    return r;
  },

  // ── Instagram ──
  postPublished: (caption: string, permalink: string) => toTeam('creator.postPublished', C.postPublished({ caption, permalink })),
  postFailed: (caption: string, error: string) => toTeam('creator.postFailed', C.postFailed({ caption, error, url: dash('/schedule') })),
  instagramAttention: (reason: string) => toTeam('creator.instagramAttention', C.instagramAttention({ reason, url: dash('/instagram') })),

  // ── team accounts ──
  teamInvite: (u: { name: string; email: string; role: string }, password: string, inviter: string) =>
    sendMail(u.email, 'team.invite', T.invite({ ...u, inviter, password, url: `${env.appUrl}/login`, app: env.appName })),
  passwordReset: (u: { name: string; email: string }, password: string) =>
    sendMail(u.email, 'team.passwordReset', T.passwordReset({ name: u.name, password, url: `${env.appUrl}/login`, app: env.appName })),
};

/** Fire-and-forget wrapper so a mail problem never breaks the action */
export const quietly = (p: Promise<unknown>) => p.catch(e => console.error('[notify]', e?.message || e));

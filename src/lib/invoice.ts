import 'server-only';
import path from 'node:path';
import PDFDocument from 'pdfkit';
import { prisma, n } from './prisma';
import { getBusiness, saveBusiness, type Business } from './data';
import { env } from './env';
import { fyOf, money2, amountInWords, GST_STATES, isoDate } from './util';

export type Item = { desc: string; sac: string; qty: number; rate: number };
export type Party = { name: string; gstin: string; address: string; stateCode: string; email?: string; phone?: string; pan?: string };

const r2 = (x: number) => Math.round(x * 100) / 100;
const stateCodeOf = (gstin?: string, state?: string) => {
  if (gstin && /^\d{2}/.test(gstin)) return gstin.slice(0, 2);
  if (state) { if (/^\d{2}$/.test(state)) return state; const hit = Object.entries(GST_STATES).find(([, v]) => v.toLowerCase() === state.toLowerCase()); if (hit) return hit[0]; }
  return '';
};

/** GST maths: same state → CGST + SGST (half each); other state → IGST; seller without GSTIN → no tax. */
export function computeTotals(items: Item[], taxRate: number, seller: { gstin: string; stateCode: string }, buyer: { gstin?: string; state?: string }) {
  const subtotal = r2(items.reduce((s, i) => s + (+i.qty || 0) * (+i.rate || 0), 0));
  const registered = !!seller.gstin;
  const rate = registered ? +taxRate || 0 : 0;
  const pos = stateCodeOf(buyer.gstin, buyer.state) || seller.stateCode;
  const intra = pos === seller.stateCode;
  const tax = r2(subtotal * rate / 100);
  const cgst = intra ? r2(tax / 2) : 0, sgst = intra ? r2(tax - cgst) : 0, igst = intra ? 0 : tax;
  return { subtotal, cgst, sgst, igst, total: r2(subtotal + tax), placeOfSupply: pos, intra, registered, rate };
}

export function cleanItems(raw: unknown, defaultSac: string): Item[] {
  const arr = Array.isArray(raw) ? raw : [];
  return arr.map((i: any) => ({ desc: String(i?.desc ?? '').slice(0, 300).trim(), sac: String(i?.sac || defaultSac).slice(0, 10), qty: Math.max(0, +i?.qty || 0), rate: Math.max(0, +i?.rate || 0) }))
    .filter(i => i.desc && i.qty > 0).slice(0, 50);
}

/** Recalculate and store totals for a draft */
export async function recalc(id: string) {
  const inv = await prisma.invoice.findUniqueOrThrow({ where: { id }, include: { brand: true } });
  const b = await getBusiness();
  const t = computeTotals(inv.items as Item[], n(inv.taxRate), b, { gstin: inv.brand.gstin, state: inv.brand.state });
  return prisma.invoice.update({ where: { id }, data: { subtotal: t.subtotal, cgst: t.cgst, sgst: t.sgst, igst: t.igst, total: t.total, placeOfSupply: t.placeOfSupply } });
}

/** Issue a draft: gives it the next number for its financial year (e.g. INV/26-27/0007) and freezes seller/buyer details. */
export async function issueInvoice(id: string) {
  return prisma.$transaction(async tx => {
    const inv = await tx.invoice.findUniqueOrThrow({ where: { id }, include: { brand: true } });
    if (inv.status !== 'DRAFT') throw new Error('Only drafts can be issued');
    const items = inv.items as Item[];
    if (!items.length) throw new Error('Add at least one line item');
    const s = await tx.setting.findUnique({ where: { key: 'business' } });
    const b = { ...(await getBusiness()), ...((s?.value as object) || {}) } as Business;
    if (!b.legalName || !b.address) throw new Error('Fill your business details in Settings first (name and address)');
    const fy = fyOf(inv.issueDate), seq = (b.counters?.[fy] || 0) + 1;
    const number = `${(b.invoicePrefix || 'INV').replace(/[^A-Za-z0-9-]/g, '').slice(0, 6)}/${fy}/${String(seq).padStart(4, '0')}`;
    await tx.setting.upsert({ where: { key: 'business' }, create: { key: 'business', value: { ...b, counters: { ...b.counters, [fy]: seq } } as any }, update: { value: { ...b, counters: { ...b.counters, [fy]: seq } } as any } });
    const t = computeTotals(items, n(inv.taxRate), b, { gstin: inv.brand.gstin, state: inv.brand.state });
    const seller: Party = { name: b.legalName, gstin: b.gstin, address: b.address, stateCode: b.stateCode, email: b.email, phone: b.phone, pan: b.pan };
    const buyer: Party = { name: inv.brand.name, gstin: inv.brand.gstin, address: inv.brand.address, stateCode: t.placeOfSupply, email: inv.brand.email, phone: inv.brand.phone };
    return tx.invoice.update({ where: { id }, data: { number, status: 'ISSUED', subtotal: t.subtotal, cgst: t.cgst, sgst: t.sgst, igst: t.igst, total: t.total, placeOfSupply: t.placeOfSupply, seller: seller as any, buyer: buyer as any } });
  });
}

/** Paid so far against this invoice; a PAID status also covers legacy standalone invoices. */
export async function invoicePaid(id: string) {
  const inv = await prisma.invoice.findUniqueOrThrow({ where: { id }, select: { status: true, total: true } });
  const paid = await prisma.payment.aggregate({ where: { invoiceId: id, status: 'CONFIRMED' }, _sum: { amount: true } });
  const amount = n(paid._sum.amount);
  return inv.status === 'PAID' ? Math.max(amount, n(inv.total)) : amount;
}

// ─── PDF ───────────────────────────────────────────────────────────
const FONT_DIR = path.join(/* turbopackIgnore: true */ process.cwd(), 'assets', 'fonts');

export async function invoicePdf(id: string): Promise<Buffer> {
  const inv = await prisma.invoice.findUniqueOrThrow({ where: { id }, include: { brand: true, collab: true } });
  const b = await getBusiness();
  const seller: Party = (inv.seller as Party) || { name: b.legalName || '—', gstin: b.gstin, address: b.address, stateCode: b.stateCode, email: b.email, phone: b.phone, pan: b.pan };
  const buyer: Party = (inv.buyer as Party) || { name: inv.brand.name, gstin: inv.brand.gstin, address: inv.brand.address, stateCode: inv.placeOfSupply, email: inv.brand.email };
  const items = inv.items as Item[];
  const tot = { subtotal: n(inv.subtotal), cgst: n(inv.cgst), sgst: n(inv.sgst), igst: n(inv.igst), total: n(inv.total) };
  const rate = n(inv.taxRate), paid = await invoicePaid(id);

  const doc = new PDFDocument({ size: 'A4', margin: 44, info: { Title: `Invoice ${inv.number || 'Draft'}`, Author: seller.name } });
  doc.registerFont('R', path.join(FONT_DIR, 'Inter-Regular.otf'));
  doc.registerFont('B', path.join(FONT_DIR, 'Inter-SemiBold.otf'));
  const chunks: Buffer[] = []; doc.on('data', c => chunks.push(c));
  const done = new Promise<Buffer>(res => doc.on('end', () => res(Buffer.concat(chunks))));

  const W = doc.page.width - 88, L = 44, ink = '#111214', mut = '#6b6f76', line = '#e3e5e8';
  const rupee = (v: number) => '₹' + money2(v);

  // header
  doc.font('B').fontSize(20).fillColor(ink).text(seller.gstin ? 'TAX INVOICE' : 'INVOICE', L, 44);
  doc.font('R').fontSize(9).fillColor(mut).text(inv.status === 'DRAFT' ? 'DRAFT — not a valid invoice yet' : 'Original for recipient', L, 70);
  doc.font('B').fontSize(10).fillColor(ink).text(inv.number || 'DRAFT', L, 44, { width: W, align: 'right' });
  doc.font('R').fontSize(9).fillColor(mut)
    .text(`Invoice date: ${fmt(inv.issueDate)}`, L, 60, { width: W, align: 'right' })
    .text(`Due date: ${fmt(inv.dueDate)}`, { width: W, align: 'right' })
    .text(`Place of supply: ${GST_STATES[inv.placeOfSupply] || inv.placeOfSupply || '—'}${inv.placeOfSupply ? ` (${inv.placeOfSupply})` : ''}`, { width: W, align: 'right' });

  // parties
  let y = 112;
  const party = (title: string, p: Party, x: number) => {
    doc.font('B').fontSize(8).fillColor(mut).text(title, x, y);
    doc.font('B').fontSize(11).fillColor(ink).text(p.name || '—', x, y + 13, { width: W / 2 - 12 });
    doc.font('R').fontSize(9).fillColor(ink);
    [p.address, p.gstin && `GSTIN: ${p.gstin}`, p.pan && `PAN: ${p.pan}`, p.stateCode && `State: ${GST_STATES[p.stateCode] || p.stateCode} (${p.stateCode})`, [p.email, p.phone].filter(Boolean).join(' · ')]
      .filter(Boolean).forEach(t => doc.text(String(t), { width: W / 2 - 12 }));
    return doc.y;
  };
  const yEnd = Math.max(party('BILLED BY', seller, L), party('BILLED TO', buyer, L + W / 2 + 12));
  y = yEnd + 18;
  if (inv.collab) { doc.font('R').fontSize(9).fillColor(mut).text(`Collab: ${inv.collab.name}`, L, y); y = doc.y + 8; }

  // table
  const cols = [{ k: '#', w: 22 }, { k: 'Description', w: W - 22 - 60 - 40 - 80 - 90 }, { k: 'SAC', w: 60 }, { k: 'Qty', w: 40, r: true }, { k: 'Rate', w: 80, r: true }, { k: 'Amount', w: 90, r: true }];
  const row = (vals: string[], bold = false, fill?: string) => {
    const h = Math.max(...vals.map((v, i) => doc.font(bold ? 'B' : 'R').fontSize(9).heightOfString(v, { width: cols[i].w - 8 }))) + 10;
    if (y + h > doc.page.height - 160) { doc.addPage(); y = 44; }
    if (fill) doc.rect(L, y, W, h).fill(fill);
    let x = L; vals.forEach((v, i) => { doc.font(bold ? 'B' : 'R').fontSize(9).fillColor(ink).text(v, x + 4, y + 5, { width: cols[i].w - 8, align: cols[i].r ? 'right' : 'left' }); x += cols[i].w; });
    y += h; doc.moveTo(L, y).lineTo(L + W, y).strokeColor(line).lineWidth(0.6).stroke();
  };
  row(cols.map(c => c.k), true, '#f4f5f7');
  items.forEach((it, i) => row([String(i + 1), it.desc, it.sac || '', String(it.qty), money2(it.rate), money2(it.qty * it.rate)]));

  // totals
  y += 10;
  const tl = (label: string, val: string, bold = false) => {
    doc.font(bold ? 'B' : 'R').fontSize(bold ? 11 : 9.5).fillColor(ink).text(label, L + W - 250, y, { width: 140 }).text(val, L + W - 110, y, { width: 110, align: 'right' }); y += bold ? 20 : 15;
  };
  tl('Taxable value', rupee(tot.subtotal));
  if (tot.cgst || tot.sgst) { tl(`CGST @ ${rate / 2}%`, rupee(tot.cgst)); tl(`SGST @ ${rate / 2}%`, rupee(tot.sgst)); }
  if (tot.igst) tl(`IGST @ ${rate}%`, rupee(tot.igst));
  doc.moveTo(L + W - 250, y).lineTo(L + W, y).strokeColor(ink).lineWidth(1).stroke(); y += 6;
  tl('Total', rupee(tot.total), true);
  if (paid > 0) { tl('Paid', '− ' + rupee(paid)); tl('Balance due', rupee(Math.max(0, tot.total - paid)), true); }
  doc.font('R').fontSize(9).fillColor(mut).text(`Amount in words: ${amountInWords(tot.total)}`, L, y + 4, { width: W }); y = doc.y + 16;

  // payment details + notes
  const pay = [b.bankName && `Bank: ${b.bankName}`, b.bankAccount && `A/c: ${b.bankAccount}`, b.ifsc && `IFSC: ${b.ifsc}`, b.upi && `UPI: ${b.upi}`].filter(Boolean) as string[];
  if (y > doc.page.height - 150) { doc.addPage(); y = 44; }
  if (pay.length) { doc.font('B').fontSize(8).fillColor(mut).text('PAYMENT DETAILS', L, y); doc.font('R').fontSize(9).fillColor(ink).text(pay.join('   ·   '), L, y + 12, { width: W }); y = doc.y + 12; }
  const notes = [inv.notes, b.terms].filter(Boolean).join('\n');
  if (notes) { doc.font('B').fontSize(8).fillColor(mut).text('NOTES', L, y); doc.font('R').fontSize(9).fillColor(ink).text(notes, L, y + 12, { width: W }); y = doc.y + 12; }
  if (!seller.gstin) doc.font('R').fontSize(8).fillColor(mut).text('Supplier not registered under GST — no GST charged.', L, y, { width: W });

  doc.font('R').fontSize(8).fillColor(mut).text(`Generated by ${env.appName}. This is a computer-generated invoice.`, L, doc.page.height - 60, { width: W, align: 'center' });
  doc.end();
  return done;
}
const fmt = (d: Date) => new Date(isoDate(d) + 'T12:00:00Z').toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });

export { saveBusiness };

import 'server-only';
import { body, ApiError } from './api';
import { today } from './data';
import { str, num, dateOnly, PLATFORMS } from './util';

// Request-body parsers shared by API routes (only fields present in the request are returned)
export async function brandFields(req: Request) {
  const b = await body(req as any);
  return { name: str(b.get('name'), 120), contact: str(b.get('contact'), 80), email: str(b.get('email'), 120).toLowerCase(), phone: str(b.get('phone'), 30), gstin: str(b.get('gstin'), 15).toUpperCase(), address: str(b.get('address'), 400), state: str(b.get('state'), 40), details: str(b.get('details'), 1000) };
}

const CO = ['IN_PROGRESS', 'COMPLETED', 'CANCELLED'];
export async function collabFields(req: Request) {
  const b = await body(req as any), o: Record<string, any> = {};
  if (b.has('brandId')) o.brandId = str(b.get('brandId'), 40);
  if (b.has('name')) o.name = str(b.get('name'), 160);
  if (b.has('date')) o.date = dateOnly(str(b.get('date'), 10)) || dateOnly(today());
  if (b.has('brief')) o.brief = str(b.get('brief'), 5000);
  if (b.has('status')) { const s = str(b.get('status')); if (!CO.includes(s)) throw new ApiError(400, 'Bad status'); o.status = s; }
  if (b.has('amount')) o.amount = num(b.get('amount'));
  return o;
}

const DL = ['PENDING', 'IN_PROGRESS', 'SENT', 'LIVE'];
export async function deliverableFields(req: Request) {
  const b = await body(req as any), o: Record<string, any> = {};
  if (b.has('collabId')) o.collabId = str(b.get('collabId'), 40);
  if (b.has('title')) o.title = str(b.get('title'), 160);
  if (b.has('platform')) o.platform = PLATFORMS.includes(str(b.get('platform'))) ? str(b.get('platform')) : 'Instagram';
  if (b.has('dueDate')) o.dueDate = dateOnly(str(b.get('dueDate'), 10));
  if (b.has('status')) { if (!DL.includes(str(b.get('status')))) throw new ApiError(400, 'Bad status'); o.status = str(b.get('status')); }
  if (b.has('link')) o.link = str(b.get('link'), 500);
  return o;
}

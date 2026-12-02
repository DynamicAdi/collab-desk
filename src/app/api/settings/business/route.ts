import { handler, body, ApiError } from '@/lib/api';
import { saveBusiness } from '@/lib/data';
import { str, num, GST_STATES } from '@/lib/util';

// OWNER only (enforced in proxy.ts + here)
export const PUT = handler(async req => {
  const b = await body(req), s = (k: string, m = 200) => str(b.get(k), m);
  const gstin = s('gstin', 15).toUpperCase();
  if (gstin && !/^\d{2}[A-Z0-9]{13}$/.test(gstin)) throw new ApiError(400, 'GSTIN should be 15 characters');
  const stateCode = gstin ? gstin.slice(0, 2) : s('stateCode', 2);
  if (!GST_STATES[stateCode]) throw new ApiError(400, 'Pick your state');
  await saveBusiness({ legalName: s('legalName', 120), gstin, pan: s('pan', 10).toUpperCase(), address: s('address', 400), stateCode, email: s('email', 120), phone: s('phone', 30),
    bankName: s('bankName', 80), bankAccount: s('bankAccount', 30), ifsc: s('ifsc', 11).toUpperCase(), upi: s('upi', 80), invoicePrefix: s('invoicePrefix', 6).replace(/[^A-Za-z0-9-]/g, '') || 'INV',
    sac: s('sac', 10) || '998361', taxRate: Math.min(28, num(b.get('taxRate'))), paymentTermsDays: Math.round(num(b.get('paymentTermsDays'))) || 15, terms: s('terms', 600) });
  return { message: 'Business details saved' };
}, { role: 'OWNER' });

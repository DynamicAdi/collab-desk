// Shared helpers (safe on server and client)
export const money = (n: number | string | null | undefined) => '₹' + Math.round(+(n ?? 0) || 0).toLocaleString('en-IN');
export const compact = (n: number) => new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 }).format(+n || 0);
export const str = (v: unknown, max = 500) => String(v ?? '').slice(0, max).trim();
export const num = (v: unknown) => { const n = parseFloat(String(v ?? '').replace(/,/g, '')); return Number.isFinite(n) && n > 0 ? Math.round(n * 100) / 100 : 0; };
export const safeUrl = (u?: string | null) => (u ? (/^https?:\/\//i.test(u) ? u : 'https://' + u) : '');
export const wa = (n?: string | null, text?: string) => `https://wa.me/${String(n || '').replace(/\D/g, '')}${text ? '?text=' + encodeURIComponent(text) : ''}`;
export const keywordsOf = (s: string) => [...new Set(String(s || '').split(/[,\n]/).map(k => k.trim().toLowerCase()).filter(Boolean))].slice(0, 30);

/** Date-only helpers in the app timezone */
export function todayIn(tz: string) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
}
export const addDays = (iso: string, n: number) => new Date(Date.parse(iso + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10);
export const daysBetween = (a: string, b: string) => Math.round((Date.parse(b + 'T00:00:00Z') - Date.parse(a + 'T00:00:00Z')) / 864e5);

function tzOffsetMs(utcMs: number, tz: string) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' })
    .formatToParts(new Date(utcMs)).map(x => [x.type, x.value]));
  return Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute, +p.second) - utcMs;
}
/** "2026-12-01T18:30" in tz → UTC ISO string */
export function localToUtc(local: string, tz: string) {
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(local || '');
  if (!m) return null;
  const guess = Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]);
  let utc = guess - tzOffsetMs(guess, tz);
  utc = guess - tzOffsetMs(utc, tz); // second pass handles DST edges
  return new Date(utc).toISOString();
}
/** UTC ISO → "YYYY-MM-DDTHH:mm" in tz (for datetime-local inputs) */
export function utcToLocalInput(iso: string, tz: string) {
  const d = new Date(Date.parse(iso) + tzOffsetMs(Date.parse(iso), tz));
  return d.toISOString().slice(0, 16);
}
export const fmtDate = (d?: string | Date | null, tz = 'Asia/Kolkata', s = d instanceof Date ? d.toISOString() : d) =>
  s ? new Date(s.length === 10 ? s + 'T12:00:00Z' : s).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', timeZone: tz, year: new Date(s).getFullYear() === new Date().getFullYear() ? undefined : 'numeric' }) : '—';
export const fmtDateTime = (s: string | Date, tz: string) =>
  new Date(s).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', timeZone: tz });
export function ago(s: string | Date) {
  const m = (Date.now() - new Date(s).getTime()) / 6e4;
  return m < 1 ? 'just now' : m < 60 ? Math.round(m) + ' min ago' : m < 1440 ? Math.round(m / 60) + ' hours ago' : Math.round(m / 1440) + ' days ago';
}

export const CO_ST: Record<string, string> = { IN_PROGRESS: 'In progress', COMPLETED: 'Completed', CANCELLED: 'Cancelled' };
export const DL_ST: Record<string, string> = { PENDING: 'To do', IN_PROGRESS: 'In progress', SENT: 'Awaiting brand', LIVE: 'Published' };
export const INV_ST: Record<string, string> = { DRAFT: 'Draft', ISSUED: 'Issued', PAID: 'Paid', CANCELLED: 'Cancelled' };
export const PLATFORMS = ['Instagram', 'YouTube', 'YouTube Shorts', 'LinkedIn', 'X', 'Facebook', 'Moj / Josh', 'Snapchat', 'Blog', 'Podcast'];

export const accentStyle = (a: string) => (/^#[0-9a-f]{6}$/i.test(a || '') && a.toLowerCase() !== '#111111' ? ({ '--acc': a, '--accInk': '#fff' } as Record<string, string>) : undefined);

/** Indian-style amount in words: 1,18,000.50 → "One Lakh Eighteen Thousand Rupees and Fifty Paise Only" */
export function amountInWords(amount: number) {
  const a = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
  const b = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
  const two = (x: number) => (x < 20 ? a[x] : b[Math.floor(x / 10)] + (x % 10 ? ' ' + a[x % 10] : ''));
  const three = (x: number) => (x >= 100 ? a[Math.floor(x / 100)] + ' Hundred' + (x % 100 ? ' ' + two(x % 100) : '') : two(x));
  const words = (x: number): string => {
    if (x === 0) return 'Zero';
    const parts: string[] = [];
    const crore = Math.floor(x / 1e7); x %= 1e7;
    const lakh = Math.floor(x / 1e5); x %= 1e5;
    const thousand = Math.floor(x / 1e3); x %= 1e3;
    if (crore) parts.push(words(crore) + ' Crore');
    if (lakh) parts.push(two(lakh) + ' Lakh');
    if (thousand) parts.push(two(thousand) + ' Thousand');
    if (x) parts.push(three(x));
    return parts.join(' ');
  };
  const rupees = Math.floor(amount), paise = Math.round((amount - rupees) * 100);
  return `${words(rupees)} Rupees${paise ? ' and ' + two(paise) + ' Paise' : ''} Only`;
}
/** Two-decimal money for invoices: 118000 → "1,18,000.00" */
export const money2 = (n: number) => (+n || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
/** Indian financial year label for a date: 2026-11-30 → "26-27" */
export function fyOf(d: Date) { const y = d.getUTCFullYear(), m = d.getUTCMonth(); const s = m >= 3 ? y : y - 1; return `${String(s).slice(2)}-${String(s + 1).slice(2)}`; }
/** Date-only (YYYY-MM-DD) → Date at UTC midnight, for @db.Date columns */
export const dateOnly = (s?: string | null) => (s && /^\d{4}-\d{2}-\d{2}$/.test(s) ? new Date(s + 'T00:00:00Z') : null);
export const isoDate = (d?: Date | string | null) => (d ? new Date(d).toISOString().slice(0, 10) : '');

export const GST_STATES: Record<string, string> = { '01': 'Jammu & Kashmir', '02': 'Himachal Pradesh', '03': 'Punjab', '04': 'Chandigarh', '05': 'Uttarakhand', '06': 'Haryana', '07': 'Delhi', '08': 'Rajasthan', '09': 'Uttar Pradesh', '10': 'Bihar', '11': 'Sikkim', '12': 'Arunachal Pradesh', '13': 'Nagaland', '14': 'Manipur', '15': 'Mizoram', '16': 'Tripura', '17': 'Meghalaya', '18': 'Assam', '19': 'West Bengal', '20': 'Jharkhand', '21': 'Odisha', '22': 'Chhattisgarh', '23': 'Madhya Pradesh', '24': 'Gujarat', '26': 'Dadra & Nagar Haveli and Daman & Diu', '27': 'Maharashtra', '29': 'Karnataka', '30': 'Goa', '31': 'Lakshadweep', '32': 'Kerala', '33': 'Tamil Nadu', '34': 'Puducherry', '35': 'Andaman & Nicobar Islands', '36': 'Telangana', '37': 'Andhra Pradesh', '38': 'Ladakh', '97': 'Other Territory' };

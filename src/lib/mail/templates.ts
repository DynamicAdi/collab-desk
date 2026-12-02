/**
 * ALL email templates live here, grouped by who receives them:
 *   brandTemplates   → the brand / client (no login)
 *   creatorTemplates → the creator + team (OWNER and MANAGER users with notifications on)
 *   teamTemplates    → account emails for team members (invites, password resets)
 * Each template returns { subject, html, text }. Edit wording freely — logic lives in lib/notify.ts.
 */
export type Mail = { subject: string; html: string; text: string };
type Row = [label: string, value: string];

const esc = (s: unknown) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));
const rupee = (v: number) => '₹' + (Math.round(v * 100) / 100).toLocaleString('en-IN');

/** Shared layout — plain, light, readable on phones. */
function layout(o: { from: string; accent?: string; title: string; intro: string; rows?: Row[]; button?: { label: string; url: string }; note?: string; footer?: string }): Mail {
  const acc = /^#[0-9a-f]{6}$/i.test(o.accent || '') ? o.accent! : '#111111';
  const rows = (o.rows || []).filter(r => r[1]).map(([k, v]) => `<tr><td style="padding:6px 0;color:#6b6f76;width:40%">${esc(k)}</td><td style="padding:6px 0;color:#111214;font-weight:600">${esc(v)}</td></tr>`).join('');
  const html = `<!doctype html><html><body style="margin:0;background:#f6f7f8;font-family:Inter,Segoe UI,Arial,sans-serif;color:#111214">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f6f7f8;padding:24px 12px"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border:1px solid #ebecef;border-radius:14px;padding:28px">
<tr><td style="font-size:13px;color:#6b6f76;padding-bottom:14px">${esc(o.from)}</td></tr>
<tr><td style="font-size:22px;font-weight:700;line-height:1.25;padding-bottom:12px">${esc(o.title)}</td></tr>
<tr><td style="font-size:15px;line-height:1.6;padding-bottom:16px">${o.intro}</td></tr>
${rows ? `<tr><td style="padding-bottom:16px"><table role="presentation" width="100%" style="font-size:14px;border-top:1px solid #ebecef;border-bottom:1px solid #ebecef;padding:8px 0">${rows}</table></td></tr>` : ''}
${o.button ? `<tr><td style="padding:4px 0 18px"><a href="${esc(o.button.url)}" style="display:inline-block;background:${acc};color:#ffffff;text-decoration:none;padding:12px 20px;border-radius:10px;font-weight:600;font-size:15px">${esc(o.button.label)}</a></td></tr>` : ''}
${o.note ? `<tr><td style="font-size:13px;color:#6b6f76;line-height:1.6">${o.note}</td></tr>` : ''}
</table>
<p style="font-size:12px;color:#9a9ea6;margin-top:14px">${esc(o.footer || 'Sent by ' + o.from)}</p>
</td></tr></table></body></html>`;
  const strip = (h: string) => h.replace(/<br\s*\/?>/g, '\n').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'");
  const text = [o.title, '', strip(o.intro), '', ...(o.rows || []).filter(r => r[1]).map(([k, v]) => `${k}: ${v}`), o.button ? `\n${o.button.label}: ${o.button.url}` : '', o.note ? '\n' + strip(o.note) : ''].join('\n');
  return { subject: '', html, text };
}
const mail = (subject: string, m: Mail): Mail => ({ ...m, subject });

type Base = { creator: string; accent?: string };

// ═══════════════════════ BRAND / CLIENT ═══════════════════════
export const brandTemplates = {
  /** Brand filled “Start a collab” on the profile */
  requestReceived: (p: Base & { contact: string; collab: string; trackUrl: string }) => mail(`We got your collab request — ${p.collab}`, layout({
    from: p.creator, accent: p.accent, title: 'Request received ✓',
    intro: `Hi ${esc(p.contact || 'there')}, thanks for reaching out! ${esc(p.creator)} will look at <b>${esc(p.collab)}</b> and reply soon.`,
    button: { label: 'Track your request', url: p.trackUrl }, note: 'Save this link — it shows the status, deliverables and payments for this collab.' })),

  requestAccepted: (p: Base & { contact: string; collab: string; trackUrl: string }) => mail(`${p.creator} accepted your collab 🎉`, layout({
    from: p.creator, accent: p.accent, title: 'Your collab is on!',
    intro: `Hi ${esc(p.contact || 'there')}, ${esc(p.creator)} accepted <b>${esc(p.collab)}</b>. You can follow the deliverables and payments on your tracking page.`,
    button: { label: 'Open tracking page', url: p.trackUrl } })),

  requestDeclined: (p: Base & { contact: string; collab: string }) => mail(`About your collab request — ${p.collab}`, layout({
    from: p.creator, accent: p.accent, title: 'Not this time',
    intro: `Hi ${esc(p.contact || 'there')}, thank you for thinking of ${esc(p.creator)}. They can’t take up <b>${esc(p.collab)}</b> right now. Feel free to reach out again for future campaigns.` })),

  deliverableLive: (p: Base & { collab: string; title: string; platform: string; link: string; trackUrl: string }) => mail(`Live now: ${p.title}`, layout({
    from: p.creator, accent: p.accent, title: 'Your content is live 🚀',
    intro: `<b>${esc(p.title)}</b> for <b>${esc(p.collab)}</b> is now live on ${esc(p.platform)}.`,
    button: p.link ? { label: 'View the post', url: p.link } : { label: 'Open tracking page', url: p.trackUrl } })),

  proofReceived: (p: Base & { collab: string; amount: number; trackUrl: string }) => mail(`Payment proof received — ${p.collab}`, layout({
    from: p.creator, accent: p.accent, title: 'Thanks, we got your proof',
    intro: `We received your payment screenshot for <b>${rupee(p.amount)}</b>. ${esc(p.creator)} will confirm it once it reflects in their account.`,
    button: { label: 'See payment status', url: p.trackUrl } })),

  paymentConfirmed: (p: Base & { collab: string; amount: number; balance: number; trackUrl: string }) => mail(`Payment received — ${rupee(p.amount)}`, layout({
    from: p.creator, accent: p.accent, title: 'Payment received ✓',
    intro: `${esc(p.creator)} confirmed your payment for <b>${esc(p.collab)}</b>.`,
    rows: [['Amount', rupee(p.amount)], ['Balance left', p.balance > 0 ? rupee(p.balance) : 'Fully paid']],
    button: { label: 'Open tracking page', url: p.trackUrl } })),

  /** Sent with the invoice PDF attached */
  invoiceIssued: (p: Base & { number: string; total: number; dueDate: string; collab: string; bank: string; upi: string; trackUrl?: string }) => mail(`Invoice ${p.number} from ${p.creator}`, layout({
    from: p.creator, accent: p.accent, title: `Invoice ${p.number}`,
    intro: `Please find the invoice for <b>${esc(p.collab || 'our collab')}</b> attached as a PDF.`,
    rows: [['Amount due', rupee(p.total)], ['Due date', p.dueDate], ['Bank', p.bank], ['UPI', p.upi]],
    button: p.trackUrl ? { label: 'Upload payment proof', url: p.trackUrl } : undefined,
    note: 'After paying, you can upload the screenshot on the tracking page so it gets confirmed faster.' })),

  paymentReminder: (p: Base & { contact: string; collab: string; balance: number; days: number; invoice?: string; trackUrl: string }) => mail(`Gentle reminder: ${rupee(p.balance)} pending${p.invoice ? ' — ' + p.invoice : ''}`, layout({
    from: p.creator, accent: p.accent, title: 'Friendly payment reminder',
    intro: `Hi ${esc(p.contact || 'there')}, just a reminder that <b>${rupee(p.balance)}</b> is pending for <b>${esc(p.collab)}</b>${p.days > 0 ? ` (${p.days} days since the collab date)` : ''}.`,
    rows: [['Invoice', p.invoice || ''], ['Pending', rupee(p.balance)]],
    button: { label: 'Pay & upload proof', url: p.trackUrl }, note: 'Already paid? Please ignore this, or upload the screenshot on the page above.' })),
};

// ═══════════════════════ CREATOR + TEAM (notifications) ═══════════════════════
export const creatorTemplates = {
  newRequest: (p: Base & { brand: string; collab: string; budget: number; contact: string; url: string }) => mail(`New collab request: ${p.brand}`, layout({
    from: 'Collab Desk', title: `${p.brand} wants to collab`, intro: `A brand filled “Start a collab” on your profile.`,
    rows: [['Collab', p.collab], ['Budget', p.budget ? rupee(p.budget) : '—'], ['Contact', p.contact]],
    button: { label: 'Review request', url: p.url } })),

  proofUploaded: (p: Base & { brand: string; collab: string; amount: number; url: string }) => mail(`${p.brand} uploaded a payment proof`, layout({
    from: 'Collab Desk', title: 'Check a payment proof', intro: `<b>${esc(p.brand)}</b> says they paid <b>${rupee(p.amount)}</b> for <b>${esc(p.collab)}</b>. Check your bank/UPI app and confirm.`,
    button: { label: 'Confirm payment', url: p.url } })),

  overdueDigest: (p: { items: { brand: string; collab: string; balance: number; days: number }[]; url: string }) => mail(`${p.items.length} payment${p.items.length > 1 ? 's' : ''} pending over 15 days`, layout({
    from: 'Collab Desk', title: 'Payments to chase', intro: 'These collabs still have money pending:',
    rows: p.items.slice(0, 12).map(i => [`${i.brand} · ${i.collab}`, `${rupee(i.balance)} · ${i.days} days`] as Row),
    button: { label: 'Open payments', url: p.url } })),

  postPublished: (p: { caption: string; permalink: string }) => mail('Posted to Instagram ✓', layout({
    from: 'Collab Desk', title: 'Your scheduled post is live', intro: esc(p.caption.slice(0, 160) || 'Your post'), button: p.permalink ? { label: 'View on Instagram', url: p.permalink } : undefined })),

  postFailed: (p: { caption: string; error: string; url: string }) => mail('⚠ A scheduled post failed', layout({
    from: 'Collab Desk', title: 'We couldn’t post to Instagram', intro: `“${esc(p.caption.slice(0, 120) || 'Untitled')}” failed: <b>${esc(p.error)}</b>`, button: { label: 'Fix & retry', url: p.url } })),

  instagramAttention: (p: { reason: string; url: string }) => mail('⚠ Instagram needs attention', layout({
    from: 'Collab Desk', title: 'Reconnect Instagram', intro: `${esc(p.reason)} Scheduled posts and auto replies are paused until you reconnect.`, button: { label: 'Reconnect', url: p.url } })),
};

// ═══════════════════════ TEAM ACCOUNT EMAILS ═══════════════════════
export const teamTemplates = {
  invite: (p: { name: string; inviter: string; email: string; password: string; role: string; url: string; app: string }) => mail(`${p.inviter} added you to ${p.app}`, layout({
    from: p.app, title: `Welcome, ${p.name}`, intro: `${esc(p.inviter)} added you as <b>${esc(p.role.toLowerCase())}</b>. Log in with these details and change your password after.`,
    rows: [['Email', p.email], ['Temporary password', p.password]], button: { label: 'Log in', url: p.url } })),

  passwordReset: (p: { name: string; password: string; url: string; app: string }) => mail(`Your ${p.app} password was reset`, layout({
    from: p.app, title: 'New password', intro: `Hi ${esc(p.name)}, the owner reset your password.`, rows: [['Temporary password', p.password]], button: { label: 'Log in', url: p.url } })),
};

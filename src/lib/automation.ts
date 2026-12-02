import 'server-only';
import { prisma, getSetting } from './prisma';
import { getAccount, replyToComment, privateReply, sendDm } from './ig';

export type AutoSettings = { comments: boolean; dms: boolean; welcomeEnabled: boolean; welcomeText: string };
export const DEFAULT_AUTO: AutoSettings = { comments: true, dms: true, welcomeEnabled: false, welcomeText: 'Hey {name}! Thanks for the message 🙌 I usually reply within a day.' };
export const getAutoSettings = () => getSetting<AutoSettings>('automation', DEFAULT_AUTO);

const fill = (t: string, name?: string) => t.replace(/\s*\{name\}/gi, name ? ' @' + name : '').replace(/[ \t]{2,}/g, ' ').trim();
const pick = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)];
export function matches(text: string, keywords: string[]) {
  if (!keywords.length) return true; // empty = every comment / message
  const t = ` ${text.toLowerCase().replace(/[^\p{L}\p{N}#@]+/gu, ' ')} `;
  return keywords.some(k => { const kk = k.toLowerCase().trim(); return kk && (t.includes(` ${kk} `) || (kk.length > 3 && t.includes(kk))); });
}

/** Insert-or-skip: each comment / message is handled once, even if Meta retries the webhook. */
async function claim(kind: string, ref: string, igUser: string, username: string, textIn: string) {
  try { await prisma.automationLog.create({ data: { kind, ref, igUser, username, textIn: textIn.slice(0, 1000), status: 'processing' } }); return true; }
  catch (e: any) { if (e?.code === 'P2002') return false; throw e; }
}
const finish = (ref: string, status: string, textOut = '', error = '') =>
  prisma.automationLog.update({ where: { ref }, data: { status, textOut: textOut.slice(0, 2000), error: error.slice(0, 500) } });

// ---------- comments ----------
export async function onComment(v: any) {
  const [acc, s] = await Promise.all([getAccount(), getAutoSettings()]);
  const commentId = String(v?.id || ''), text = String(v?.text || ''), fromId = String(v?.from?.id || ''), username = String(v?.from?.username || ''), mediaId = String(v?.media?.id || '');
  if (!commentId || !acc.token || !s.comments) return;
  if (fromId && fromId === acc.userId) return; // our own replies — avoid loops
  const ref = 'c:' + commentId;
  if (!(await claim('comment', ref, fromId, username, text))) return;
  const rules = await prisma.commentRule.findMany({ where: { active: true }, orderBy: { createdAt: 'asc' } });
  const rule = rules.find(r => (!r.mediaId || r.mediaId === mediaId) && matches(text, r.keywords));
  if (!rule) return finish(ref, 'no_rule');
  const out: string[] = [], errs: string[] = [];
  const replies = rule.replies.filter(Boolean);
  if (replies.length) { const msg = fill(pick(replies), username); try { await replyToComment(commentId, msg); out.push('Reply: ' + msg); } catch (e: any) { errs.push('Reply failed: ' + e.message); } }
  if (rule.dmText) { const msg = fill(rule.dmText, username); try { await privateReply(commentId, msg); out.push('DM: ' + msg); } catch (e: any) { errs.push('DM failed: ' + e.message); } }
  await prisma.commentRule.update({ where: { id: rule.id }, data: { hits: { increment: 1 } } });
  await finish(ref, errs.length ? (out.length ? 'partial' : 'failed') : 'sent', `[${rule.name}] ` + out.join(' | '), errs.join(' | '));
}

// ---------- DMs ----------
export async function onMessage(m: any) {
  const [acc, s] = await Promise.all([getAccount(), getAutoSettings()]);
  const msg = m?.message; if (!msg || msg.is_echo || msg.is_deleted || !acc.token || !s.dms) return;
  const sender = String(m?.sender?.id || ''), text = String(msg.text || ''), mid = String(msg.mid || '');
  if (!sender || sender === acc.userId || !mid) return;
  const ref = 'm:' + mid;
  if (!(await claim('dm', ref, sender, '', text || '[attachment]'))) return;
  let reply = '', ruleId = '';
  if (text) {
    const rules = await prisma.dmRule.findMany({ where: { active: true }, orderBy: { createdAt: 'asc' } });
    const r = rules.find(r => r.keywords.length && matches(text, r.keywords)); if (r) { reply = r.reply; ruleId = r.id; }
  }
  if (!reply && s.welcomeEnabled && s.welcomeText) {
    const recent = await prisma.automationLog.findFirst({ where: { kind: 'dm', igUser: sender, status: 'sent', textOut: { startsWith: '[welcome]' }, createdAt: { gt: new Date(Date.now() - 864e5) } } });
    if (!recent) { reply = s.welcomeText; ruleId = 'welcome'; }
  }
  if (!reply) return finish(ref, 'no_rule');
  const outText = fill(reply);
  try {
    await sendDm(sender, outText);
    if (ruleId !== 'welcome') await prisma.dmRule.update({ where: { id: ruleId }, data: { hits: { increment: 1 } } });
    await finish(ref, 'sent', (ruleId === 'welcome' ? '[welcome] ' : '') + outText);
  } catch (e: any) { await finish(ref, 'failed', outText, e.message); }
}

export async function handleWebhook(body: any) {
  if (!body || (body.object !== 'instagram' && body.object !== 'page')) return;
  for (const entry of body.entry || []) {
    for (const ch of entry.changes || []) if (ch.field === 'comments' || ch.field === 'live_comments') await onComment(ch.value).catch(e => console.error('[comment]', e));
    for (const m of entry.messaging || []) await onMessage(m).catch(e => console.error('[dm]', e));
  }
}

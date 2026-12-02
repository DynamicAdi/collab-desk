import { prisma } from '@/lib/prisma';
import { handler, body, ApiError } from '@/lib/api';
import { matches, getAutoSettings } from '@/lib/automation';
import { str } from '@/lib/util';

// "Try it" box — shows which rule would answer, without touching Instagram
export const POST = handler(async req => {
  const b = await body(req), text = str(b.get('text'), 1000), kind = b.get('kind');
  if (!text) throw new ApiError(400, 'Type a sample message');
  if (kind === 'comment') {
    const r = (await prisma.commentRule.findMany({ where: { active: true }, orderBy: { createdAt: 'asc' } })).find(r => matches(text, r.keywords));
    if (!r) return { message: 'No rule matches — nothing would be sent.' };
    const rep = (s: string) => s.replace(/\s*\{name\}/gi, ' @user');
    return { message: `Matches “${r.name}”${r.mediaId ? ' (only on ' + (r.mediaLabel || 'one post') + ')' : ''} → ${r.replies.length ? `reply: “${rep(r.replies[0])}”` : 'no public reply'}${r.dmText ? ` + DM: “${rep(r.dmText)}”` : ''}` };
  }
  const r = (await prisma.dmRule.findMany({ where: { active: true }, orderBy: { createdAt: 'asc' } })).find(r => matches(text, r.keywords));
  if (r) return { message: `Matches “${r.keywords.join(', ')}” → reply: “${r.reply}”` };
  const s = await getAutoSettings();
  return { message: s.welcomeEnabled ? `No keyword matches → welcome message (once a day per person): “${s.welcomeText.replace(/\s*\{name\}/gi, '')}”` : 'No rule matches — nothing would be sent.' };
});
